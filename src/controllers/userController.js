const Validator = require('fastest-validator');
const v = new Validator();
const { User } = require('../models');
const { response } = require('../helpers/response.formatter');
const passwordHash = require('password-hash');
const fs = require('fs');
const path = require('path');

module.exports = {
  getAll: async (req, res) => {
    try {
      const data = await User.findAll({
        attributes: { exclude: ['password'] }
      });
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  getById: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await User.findByPk(id, {
        attributes: { exclude: ['password'] }
      });
      if (!data) return res.status(404).json(response(404, 'User tidak ditemukan'));
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  getProfile: async (req, res) => {
    try {
      const data = await User.findByPk(req.user.id, {
        attributes: { exclude: ['password'] }
      });
      return res.status(200).json(response(200, 'success', data));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  create: async (req, res) => {
    try {
      const { nama, email, password, role } = req.body;

      const schema = {
        nama: { type: 'string', min: 2 },
        email: { type: 'email' },
        password: { type: 'string', min: 6 },
        role: { type: 'string', optional: true },
      };
      const validate = v.validate({ nama, email, password, role: role || 'kasir' }, schema);
      if (validate.length > 0) {
        return res.status(400).json(response(400, 'Validasi Error', validate));
      }

      const existing = await User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json(response(400, 'Validasi Error', 'Email sudah terdaftar'));
      }

      const hashedPassword = passwordHash.generate(password);
      const foto = req.file ? req.file.filename : null;

      const data = await User.create({ nama, email, password: hashedPassword, role: role || 'kasir', foto });
      return res.status(201).json(response(201, 'User berhasil ditambahkan', {
        id: data.id, nama: data.nama, email: data.email, role: data.role
      }));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  update: async (req, res) => {
    try {
      const { id } = req.params;
      const { nama, email, password, role } = req.body;

      const data = await User.findByPk(id);
      if (!data) return res.status(404).json(response(404, 'User tidak ditemukan'));

      if (req.file) {
        const fotoLama = data.getDataValue('foto');
        if (fotoLama) {
          const filePosition = path.join(__dirname, '../../uploads', fotoLama);
          if (fs.existsSync(filePosition)) fs.unlinkSync(filePosition);
        }
      }

      const updatedData = {
        nama: nama || data.nama,
        email: email || data.email,
        role: role || data.role,
        foto: req.file ? req.file.filename : data.getDataValue('foto'),
      };
      if (password) updatedData.password = passwordHash.generate(password);

      await data.update(updatedData);
      return res.status(200).json(response(200, 'User berhasil diupdate'));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  destroy: async (req, res) => {
    try {
      const { id } = req.params;
      const data = await User.findByPk(id);
      if (!data) return res.status(404).json(response(404, 'User tidak ditemukan'));

      const fotoLama = data.getDataValue('foto');
      if (fotoLama) {
        const filePosition = path.join(__dirname, '../../uploads', fotoLama);
        if (fs.existsSync(filePosition)) fs.unlinkSync(filePosition);
      }

      await data.destroy();
      return res.status(200).json(response(200, 'User berhasil dihapus'));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },
};