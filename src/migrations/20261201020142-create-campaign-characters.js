'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('CampaignCharacters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      campaign_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        foreignKey: true,
        references: {
          model: 'Campaigns',
          key: 'id'
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE'
      },
      character_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        foreignKey: true,
        references: {
          model: 'Characters',
          key: 'id'
          },
          onDelete: 'CASCADE',
          onUpdate: 'CASCADE'
      },
      status: {
        allowNull: false,
        type: Sequelize.ENUM('pending', 'active', 'dead', 'retired')
      },
      joinedAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('CampaignCharacters');
  }
};