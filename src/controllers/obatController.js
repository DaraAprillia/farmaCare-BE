const Validator = require('fastest-validator');
const v = new Validator();
const { Obat, KategoriObat } = require('../models');
const { response } = require('../helpers/response.formatter');
const fs = require('fs');
const path = require('path');

module.exports = {
  getAll: async (req, res) => {
    try {
      const data = await Obat.findAll({
        include: [{ model: KategoriObat, attributes: ['nama_kategori'] }],
      });
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await Obat.findByPk(id, {
        include: [{ model: KategoriObat, attributes: ['nama_kategori'] }],
      });
      if (!data) return res.status(404).json(response(404, 'Obat tidak ditemukan'));
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  create: async (req, res) => {
    try {
      const { nama_obat, kategori_id, harga_beli, harga_jual, stok, satuan, expired_date } = req.body;

      const schema = {
        nama_obat: { type: 'string', min: 2 },
        kategori_id: { type: 'number', positive: true, integer: true },
        harga_beli: { type: 'number', positive: true, integer: true },
        harga_jual: { type: 'number', positive: true, integer: true },
        stok: { type: 'number', integer: true, min: 0 },
        satuan: { type: 'string' },
        expired_date: { type: 'string', optional: true },
      };
      const data = {
        nama_obat,
        kategori_id: Number(kategori_id),
        harga_beli: Number(harga_beli),
        harga_jual: Number(harga_jual),
        stok: Number(stok),
        satuan,
        expired_date: expired_date || null,
      };
      const validate = v.validate(data, schema);
      if (validate.length > 0) {
        return res.status(400).json(response(400, 'Validasi Error', validate));
      }

      if (!req.file) {
        return res.status(400).json(response(400, 'Foto obat harus diupload'));
      }

      const obat = await Obat.create({ ...data, foto: req.file.filename });
      return res.status(201).json(response(201, 'Obat berhasil ditambahkan', obat));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nama_obat, kategori_id, harga_beli, harga_jual, stok, satuan, expired_date } = req.body;

      const obat = await Obat.findByPk(id);
      if (!obat) return res.status(404).json(response(404, 'Obat tidak ditemukan'));

      if (req.file) {
        const imageName = obat.getDataValue('foto');
        if (imageName) {
          const filePosition = path.join(__dirname, '../../uploads', imageName);
          if (fs.existsSync(filePosition)) fs.unlinkSync(filePosition);
        }
      }

      const data = {
        nama_obat: nama_obat || obat.nama_obat,
        kategori_id: Number(kategori_id) || obat.kategori_id,
        harga_beli: Number(harga_beli) || obat.harga_beli,
        harga_jual: Number(harga_jual) || obat.harga_jual,
        stok: Number(stok) ?? obat.stok,
        satuan: satuan || obat.satuan,
        expired_date: expired_date || obat.expired_date,
        foto: req.file ? req.file.filename : obat.getDataValue('foto'),
      };

      await obat.update(data);
      return res.status(200).json(response(200, 'Obat berhasil diupdate', obat));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  destroy: async (req, res) => {
    try {
      const { id } = req.params;
      const obat = await Obat.findByPk(id);
      if (!obat) return res.status(404).json(response(404, 'Obat tidak ditemukan'));

      const imageName = obat.getDataValue('foto');
      if (imageName) {
        const filePosition = path.join(__dirname, '../../uploads', imageName);
        if (fs.existsSync(filePosition)) fs.unlinkSync(filePosition);
      }

      await obat.destroy();
      return res.status(200).json(response(200, 'Obat berhasil dihapus'));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },
};