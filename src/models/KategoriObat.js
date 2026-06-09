'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class KategoriObat extends Model {
    static associate(models) {
      KategoriObat.hasMany(models.Obat, { foreignKey: 'kategori_id' });
    }
  }
  KategoriObat.init({
    nama_kategori: DataTypes.STRING,
    deskripsi: DataTypes.TEXT,
  }, {
    sequelize,
    modelName: 'KategoriObat',
  });
  return KategoriObat;
};