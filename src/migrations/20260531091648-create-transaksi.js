'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Transaksis', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      kode_transaksi: { type: Sequelize.STRING, unique: true },
      user_id: { type: Sequelize.INTEGER },
      total: { type: Sequelize.INTEGER },
      bayar: { type: Sequelize.INTEGER },
      kembalian: { type: Sequelize.INTEGER },
      status: { type: Sequelize.ENUM('selesai', 'batal'), defaultValue: 'selesai' },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
    await queryInterface.addConstraint('Transaksis', {
      fields: ['user_id'],
      type: 'foreign key',
      name: 'fk_transaksis_user_id',
      references: { table: 'Users', field: 'id' },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Transaksis');
  }
};