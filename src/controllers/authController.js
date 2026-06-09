const Validator = require('fastest-validator');
const v = new Validator();
// pake {} karena ngambil class item dri folder models/item.js
const { User } = require('../models');
// pake {} karena mau ambil fucntion di file tersebut
const { response } = require('../helpers/response.formatter');
const passwordHash = require('password-hash');
const jwt = require('jsonwebtoken');
const { auth_secret } = require('../config/base.config');

module.exports = {
  register: async (req, res) => {
    try {
      const { nama, email, password, role } = req.body;

      const schema = {
        nama: { type: 'string' },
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
      const user = await User.create({
        nama, email, password: hashedPassword, role: role || 'kasir',
      });

      const formatOutput = {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      };
      return res.status(201).json(response(201, 'Register berhasil', formatOutput));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },

  login: async (req, res) => {
    try {
      const { email, password } = req.body;

      // validasi input menggunakan fastest-validator
      const schema = {
        email: { type: 'email' },
        password: { type: 'string' },
      };
      const data = {
        email: email,
        password: password,
      }
      const validate = v.validate(data, schema);
      if (validate.length > 0) {
        return res.status(400).json(response(400, "Validasi Error", validate));
      }

      // ambil data user, cari apakah emailnya terdaftar atau tidak
      // findOne : mencari 1 data bukan dari primary key

      const user = await User.findOne({ where: { email: data.email } });
      if (!user) {
        return res.status(400).json(response(400, 'Validasi Error', 'Email tidak terdaftar'));
      }
      
      // cek apakah password yang diinput sesuai dengan encrypt password di database
      const checkPassword = passwordHash.verify(data.password, user.password);
      if (!checkPassword) {
        return res.status(400).json(response(400, 'Validasi Error', 'Password tidak sesuai'));
      }

      // jika email dan password sesuai, simpan data user (selain password) ke jwt lalu buat tokennya
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        auth_secret,
        { expiresIn: '8h' }
      );

      // format output : data user dan token jwt
      const formatOutput = {
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
          foto: user.foto,
        },
        token: token,
      };
      return res.status(200).json(response(200, 'Login berhasil', formatOutput));
    } catch (error) {
      return res.status(500).json(response(500, 'Server Error', error.message));
    }
  },
};