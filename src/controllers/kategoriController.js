const Validator = require("fastest-validator");
const v = new Validator();
// pake {} karena ngambil class KategoriObat dari folder models
const { KategoriObat } = require('../models');
// pake {} karena mau ambil function di file tersebut
const { response } = require('../helpers/response.formatter');

module.exports = {
    // mengambil semua data kategori
    getAll: async (req, res) => {
        try {
            // findAll : mengambil semua data dari model
            const data = await KategoriObat.findAll();
            return res.status(200).json(response(200, "success", data));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // mengambil 1 data kategori berdasarkan id
    getById: async (req, res) => {
        try {
            // req.params : mengambil path dinamis ( /:id : ambil angka dari url)
            const { id } = req.params;

            const data = await KategoriObat.findByPk(id); // mencari berdasarkan primary key
            if (!data) {
                return res.status(404).json(response(404, "Kategori tidak ditemukan"));
            }
            return res.status(200).json(response(200, "success", data));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // membuat data kategori baru
    create: async (req, res) => {
        try {
            // req.body: mengambil inputan dari body request
            const { nama_kategori, deskripsi } = req.body;

            const schema = {
                nama_kategori: { type: "string", min: 2 },
                deskripsi: { type: "string", optional: true },
            }
            // siapkan data yang akan divalidasi
            const data = {
                nama_kategori: nama_kategori,
                deskripsi: deskripsi || '',
            }
            const validate = v.validate(data, schema);
            // jika ada error validasi
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate));
            }

            const kategori = await KategoriObat.create({
                nama_kategori: data.nama_kategori,
                deskripsi: data.deskripsi
            });
            return res.status(201).json(response(201, "Kategori berhasil ditambahkan", kategori));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // mengupdate data kategori berdasarkan id
    update: async (req, res) => {
        try {
            // req.body: mengambil inputan dari body request
            const { nama_kategori, deskripsi } = req.body;

            const schema = {
                nama_kategori: { type: "string", min: 2 },
                deskripsi: { type: "string", optional: true },
            }
            // siapkan data yang akan divalidasi
            const data = {
                nama_kategori: nama_kategori,
                deskripsi: deskripsi || '',
            }
            const validate = v.validate(data, schema);
            // jika ada error validasi
            if (validate.length > 0) {
                return res.status(400).json(response(400, "Validasi Error", validate));
            }

            // ambil data kategori sebelumnya
            const { id } = req.params;
            const kategoriBefore = await KategoriObat.findByPk(id);
            if (!kategoriBefore) {
                return res.status(404).json(response(404, "Kategori tidak ditemukan"));
            }

            // update data kategori
            await kategoriBefore.update({
                nama_kategori: data.nama_kategori,
                deskripsi: data.deskripsi
            });

            // ambil data baru yang terupdate
            const newData = await KategoriObat.findByPk(id);
            return res.status(200).json(response(200, "Kategori berhasil diupdate", newData));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },

    // menghapus data kategori berdasarkan id
    destroy: async (req, res) => {
        try {
            const { id } = req.params;

            const data = await KategoriObat.findByPk(id);
            if (!data) {
                return res.status(404).json(response(404, "Kategori tidak ditemukan"));
            }

            await data.destroy();
            return res.status(200).json(response(200, "Kategori berhasil dihapus"));
        } catch (error) {
            return res.status(500).json(response(500, "Server Error", error.message));
        }
    },
};