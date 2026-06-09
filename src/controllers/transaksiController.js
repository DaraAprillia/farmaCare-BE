const Validator = require('fastest-validator');
const v = new Validator();
const { Transaksi, DetailTransaksi, Obat, User } = require('../models');
const { sequelize } = require('../models');
const { response } = require('../helpers/response.formatter');
const { Op } = require('sequelize');

const generateKode = () => {
  const now = new Date();
  const tgl = now.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `TRX-${tgl}-${random}`;
};

module.exports = {
  getAll: async (req, res) => {
    try {
      const data = await Transaksi.findAll({
        include: [
          { model: User, attributes: ['nama'] },
          {
            model: DetailTransaksi,
            include: [{ model: Obat, attributes: ['nama_obat', 'satuan'] }],
          },
        ],
        order: [['createdAt', 'DESC']],
      });
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await Transaksi.findByPk(id, {
        include: [
          { model: User, attributes: ['nama'] },
          {
            model: DetailTransaksi,
            include: [{ model: Obat, attributes: ['nama_obat', 'satuan', 'harga_jual'] }],
          },
        ],
      });
      if (!data) return res.status(404).json(response(404, 'Transaksi tidak ditemukan'));
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  create: async (req, res) => {
    const t = await sequelize.transaction();
    try {
      const { bayar, items } = req.body;

      const schema = {
        bayar: { type: 'number', positive: true, integer: true },
        items: { type: 'array', min: 1 },
      };
      const validate = v.validate({ bayar: Number(bayar), items }, schema);
      if (validate.length > 0) {
        await t.rollback();
        return res.status(400).json(response(400, 'Validasi Error', validate));
      }

      let total = 0;
      const detailData = [];

      for (const item of items) {
        const obat = await Obat.findByPk(item.obat_id, { transaction: t });
        if (!obat) {
          await t.rollback();
          return res.status(404).json(response(404, `Obat id ${item.obat_id} tidak ditemukan`));
        }
        if (obat.stok < item.jumlah) {
          await t.rollback();
          return res.status(400).json(response(400, `Stok ${obat.nama_obat} tidak cukup`));
        }
        if (obat.expired_date) {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          if (new Date(obat.expired_date) < today) {
            await t.rollback();
            return res.status(400).json(response(400, `${obat.nama_obat} sudah expired`));
          }
        }

        const subtotal = obat.harga_jual * item.jumlah;
        total += subtotal;
        detailData.push({ obat_id: item.obat_id, jumlah: item.jumlah, harga_satuan: obat.harga_jual, subtotal });
        await obat.update({ stok: obat.stok - item.jumlah }, { transaction: t });
      }

      if (Number(bayar) < total) {
        await t.rollback();
        return res.status(400).json(response(400, 'Uang bayar kurang'));
      }

      const transaksi = await Transaksi.create({
        kode_transaksi: generateKode(),
        user_id: req.user.id,
        total,
        bayar: Number(bayar),
        kembalian: Number(bayar) - total,
        status: 'selesai',
      }, { transaction: t });

      for (const detail of detailData) {
        await DetailTransaksi.create({ transaksi_id: transaksi.id, ...detail }, { transaction: t });
      }

      await t.commit();
      return res.status(201).json(response(201, 'Transaksi berhasil', {
        id: transaksi.id,
        kode_transaksi: transaksi.kode_transaksi,
        total,
        bayar: Number(bayar),
        kembalian: Number(bayar) - total,
      }));
    } catch (error) {
      await t.rollback();
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  getDashboard: async (req, res) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const startMinggu = new Date();
      startMinggu.setDate(startMinggu.getDate() - 6);
      startMinggu.setHours(0, 0, 0, 0);

      const startBulan = new Date();
      startBulan.setDate(1);
      startBulan.setHours(0, 0, 0, 0);

      const [hariIni, mingguIni, bulanIni] = await Promise.all([
        Transaksi.findAll({ where: { createdAt: { [Op.gte]: today }, status: 'selesai' } }),
        Transaksi.findAll({ where: { createdAt: { [Op.gte]: startMinggu }, status: 'selesai' } }),
        Transaksi.findAll({ where: { createdAt: { [Op.gte]: startBulan }, status: 'selesai' } }),
      ]);

      const chartData = [];
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        const nextDate = new Date(date);
        nextDate.setDate(nextDate.getDate() + 1);
        const transaksiHari = await Transaksi.findAll({
          where: { createdAt: { [Op.gte]: date, [Op.lt]: nextDate }, status: 'selesai' }
        });
        const hari = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        chartData.push({
          name: hari[date.getDay()],
          value: transaksiHari.reduce((sum, t) => sum + t.total, 0),
          tanggal: date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        });
      }

      const { Op: OpObat } = require('sequelize');
      const totalObat = await Obat.count();
      const stokMenipis = await Obat.findAll({ where: { stok: { [Op.lte]: 10 } }, attributes: ['nama_obat', 'stok'] });
      const todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      const obatExpired = await Obat.findAll({
        where: { expired_date: { [Op.lt]: todayDate }, stok: { [Op.gt]: 0 } },
        attributes: ['nama_obat', 'stok', 'expired_date'],
      });

      return res.status(200).json(response(200, 'success', {
        total_pendapatan_hari_ini: hariIni.reduce((sum, t) => sum + t.total, 0),
        jumlah_transaksi_hari_ini: hariIni.length,
        total_pendapatan_minggu_ini: mingguIni.reduce((sum, t) => sum + t.total, 0),
        jumlah_transaksi_minggu_ini: mingguIni.length,
        total_pendapatan_bulan_ini: bulanIni.reduce((sum, t) => sum + t.total, 0),
        jumlah_transaksi_bulan_ini: bulanIni.length,
        total_obat: totalObat,
        stok_menipis: stokMenipis,
        obat_expired: obatExpired,
        chart_data: chartData,
      }));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },
};