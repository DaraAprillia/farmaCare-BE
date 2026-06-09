'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Obats', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      nama_obat: { type: Sequelize.STRING },
      kategori_id: { type: Sequelize.INTEGER },
      harga_beli: { type: Sequelize.INTEGER },
      harga_jual: { type: Sequelize.INTEGER },
      stok: { type: Sequelize.INTEGER, defaultValue: 0 },
      satuan: { type: Sequelize.STRING },
      foto: { type: Sequelize.STRING, allowNull: true },
      expired_date: { type: Sequelize.DATEONLY, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
    await queryInterface.addConstraint('Obats', {
      fields: ['kategori_id'],
      type: 'foreign key',
      name: 'fk_obats_kategori_id',
      references: { table: 'KategoriObats', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Obats');
  }
};