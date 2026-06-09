'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Obat extends Model {
    static associate(models) {
      Obat.belongsTo(models.KategoriObat, { foreignKey: 'kategori_id' });
      Obat.hasMany(models.DetailTransaksi, { foreignKey: 'obat_id' });
    }
  }
  Obat.init({
    nama_obat: DataTypes.STRING,
    kategori_id: DataTypes.INTEGER,
    harga_beli: DataTypes.INTEGER,
    harga_jual: DataTypes.INTEGER,
    stok: { type: DataTypes.INTEGER, defaultValue: 0 },
    satuan: DataTypes.STRING,
    foto: {
        type: DataTypes.STRING,
        allowNull: true,
        get() {
          const imageName = this.getDataValue('foto');
          if (!imageName) return null;
          return `http://localhost:5000/uploads/${imageName}`;
        }
      },
    expired_date: { type: DataTypes.DATEONLY, allowNull: true },
  }, {
    sequelize,
    modelName: 'Obat',
  });
  return Obat;
};