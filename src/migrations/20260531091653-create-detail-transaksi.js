'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('DetailTransaksis', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      transaksi_id: { type: Sequelize.INTEGER },
      obat_id: { type: Sequelize.INTEGER },
      jumlah: { type: Sequelize.INTEGER },
      harga_satuan: { type: Sequelize.INTEGER },
      subtotal: { type: Sequelize.INTEGER },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
    await queryInterface.addConstraint('DetailTransaksis', {
      fields: ['transaksi_id'],
      type: 'foreign key',
      name: 'fk_detail_transaksi_id',
      references: { table: 'Transaksis', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    await queryInterface.addConstraint('DetailTransaksis', {
      fields: ['obat_id'],
      type: 'foreign key',
      name: 'fk_detail_obat_id',
      references: { table: 'Obats', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('DetailTransaksis');
  }
};