'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class DetailTransaksi extends Model {
    static associate(models) {
      DetailTransaksi.belongsTo(models.Transaksi, { foreignKey: 'transaksi_id' });
      DetailTransaksi.belongsTo(models.Obat, { foreignKey: 'obat_id' });
    }
  }
  DetailTransaksi.init({
    transaksi_id: DataTypes.INTEGER,
    obat_id: DataTypes.INTEGER,
    jumlah: DataTypes.INTEGER,
    harga_satuan: DataTypes.INTEGER,
    subtotal: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'DetailTransaksi',
  });
  return DetailTransaksi;
};