  const { Transaksi, DetailTransaksi, Obat, User, KategoriObat } = require('../models');
  const { response } = require('../helpers/response.formatter');
  const ExcelJS = require('exceljs');
  const PDFDocument = require('pdfkit');

  const styleHeader = (sheet, colCount) => {
    for (let i = 1; i <= colCount; i++) {
      const cell = sheet.getRow(1).getCell(i);
      cell.font = { bold: true, color: { argb: 'FF000000' } };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.border = {
        bottom: { style: 'medium', color: { argb: 'FF000000' } },
      };
    }
  };

  module.exports = {
    exportExcel: async (req, res) => {
      try {
        const data = await Transaksi.findAll({
          include: [
            { model: User, attributes: ['nama'] },
            { model: DetailTransaksi, include: [{ model: Obat, attributes: ['nama_obat'] }] },
          ],
          order: [['createdAt', 'DESC']],
        });

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Laporan Transaksi');
        sheet.columns = [
          { header: 'No', key: 'no', width: 5 },
          { header: 'Kode Transaksi', key: 'kode', width: 25 },
          { header: 'Kasir', key: 'kasir', width: 20 },
          { header: 'Total', key: 'total', width: 15 },
          { header: 'Bayar', key: 'bayar', width: 15 },
          { header: 'Kembalian', key: 'kembalian', width: 15 },
          { header: 'Status', key: 'status', width: 12 },
          { header: 'Tanggal', key: 'tanggal', width: 20 },
        ];

        styleHeader(sheet, 8);

        data.forEach((trx, index) => {
          sheet.addRow({
            no: index + 1,
            kode: trx.kode_transaksi,
            kasir: trx.User ? trx.User.nama : '-',
            total: trx.total,
            bayar: trx.bayar,
            kembalian: trx.kembalian,
            status: trx.status,
            tanggal: new Date(trx.createdAt).toLocaleString('id-ID'),
          });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=laporan-transaksi.xlsx');
        await workbook.xlsx.write(res);
        res.end();
      } catch (error) {
        return res.status(500).json(response(500, 'Server Error', error.message));
      }
    },

    exportPDF: async (req, res) => {
      try {
        const data = await Transaksi.findAll({
          include: [
            { model: User, attributes: ['nama'] },
            { model: DetailTransaksi, include: [{ model: Obat, attributes: ['nama_obat'] }] },
          ],
          order: [['createdAt', 'DESC']],
        });

        const doc = new PDFDocument({ margin: 40 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=laporan-transaksi.pdf');
        doc.pipe(res);

        doc.fontSize(18).font('Helvetica-Bold').text('LAPORAN TRANSAKSI', { align: 'center' });
        doc.fontSize(11).font('Helvetica').text('FarmaCare', { align: 'center' });
        doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}`, { align: 'center' });
        doc.moveDown();
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.5);

        const colX = [40, 170, 270, 350, 430, 490];
        doc.fontSize(10).font('Helvetica-Bold');
        doc.text('Kode', colX[0], doc.y);
        doc.text('Kasir', colX[1], doc.y - 12);
        doc.text('Total', colX[2], doc.y - 12);
        doc.text('Bayar', colX[3], doc.y - 12);
        doc.text('Kembali', colX[4], doc.y - 12);
        doc.text('Status', colX[5], doc.y - 12);
        doc.moveDown(0.3);
        doc.moveTo(40, doc.y).lineTo(555, doc.y).stroke();
        doc.moveDown(0.3);

        doc.font('Helvetica').fontSize(9);
        data.forEach((trx) => {
          const y = doc.y;
          doc.text(trx.kode_transaksi, colX[0], y, { width: 120 });
          doc.text(trx.User ? trx.User.nama : '-', colX[1], y, { width: 90 });
          doc.text(`Rp ${trx.total.toLocaleString('id-ID')}`, colX[2], y, { width: 80 });
          doc.text(`Rp ${trx.bayar.toLocaleString('id-ID')}`, colX[3], y, { width: 80 });
          doc.text(`Rp ${trx.kembalian.toLocaleString('id-ID')}`, colX[4], y, { width: 60 });
          doc.text(trx.status, colX[5], y, { width: 50 });
          doc.moveDown(0.5);
        });
        doc.end();
      } catch (error) {
        return res.status(500).json(response(500, 'Server Error', error.message));
      }
    },

    exportObatExcel: async (req, res) => {
      try {
        const data = await Obat.findAll({
          include: [{ model: KategoriObat, attributes: ['nama_kategori'] }],
        });

        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet('Data Obat');
        sheet.columns = [
          { header: 'No', key: 'no', width: 5 },
          { header: 'Nama Obat', key: 'nama', width: 25 },
          { header: 'Kategori', key: 'kategori', width: 20 },
          { header: 'Harga Beli', key: 'harga_beli', width: 15 },
          { header: 'Harga Jual', key: 'harga_jual', width: 15 },
          { header: 'Stok', key: 'stok', width: 10 },
          { header: 'Satuan', key: 'satuan', width: 10 },
          { header: 'Expired', key: 'expired', width: 15 },
        ];

        styleHeader(sheet, 8);

        data.forEach((obat, index) => {
          sheet.addRow({
            no: index + 1,
            nama: obat.nama_obat,
            kategori: obat.KategoriObat ? obat.KategoriObat.nama_kategori : '-',
            harga_beli: obat.harga_beli,
            harga_jual: obat.harga_jual,
            stok: obat.stok,
            satuan: obat.satuan,
            expired: obat.expired_date || '-',
          });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=data-obat.xlsx');
        await workbook.xlsx.write(res);
        res.end();
      } catch (error) {
        return res.status(500).json(response(500, 'Server Error', error.message));
      }
    },
  };