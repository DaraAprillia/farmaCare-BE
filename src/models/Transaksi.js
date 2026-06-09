'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Transaksi extends Model {
    static associate(models) {
      Transaksi.belongsTo(models.User, { foreignKey: 'user_id' });
      Transaksi.hasMany(models.DetailTransaksi, { foreignKey: 'transaksi_id' });
    }
  }
  Transaksi.init({
    kode_transaksi: DataTypes.STRING,
    user_id: DataTypes.INTEGER,
    total: DataTypes.INTEGER,
    bayar: DataTypes.INTEGER,
    kembalian: DataTypes.INTEGER,
    status: { type: DataTypes.ENUM('selesai', 'batal'), defaultValue: 'selesai' },
  }, {
    sequelize,
    modelName: 'Transaksi',
  });
  return Transaksi;
};