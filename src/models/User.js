'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      User.hasMany(models.Transaksi, { foreignKey: 'user_id' });
    }
  }
  User.init({
    nama: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    role: { type: DataTypes.ENUM('admin', 'kasir'), defaultValue: 'kasir' },
    foto: {
      type: DataTypes.STRING,
      allowNull: true,
      get() {
        const fotoName = this.getDataValue('foto');
        if (!fotoName) return null;
        return `http://localhost:5000/uploads/${fotoName}`;
      }
    },
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};