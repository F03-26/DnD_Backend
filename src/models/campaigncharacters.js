'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CampaignCharacters extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Campaigns, {
        foreignKey: 'campaign_id'
      });
      this.belongsTo(models.Character, {
        foreignKey: 'character_id'
      });
    }
  }
  CampaignCharacters.init({
    campaign_id: DataTypes.INTEGER,
    character_id: DataTypes.INTEGER,
    status: DataTypes.ENUM('pending', 'active', 'dead', 'retired'),
    joinedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'CampaignCharacters',
  });
  return CampaignCharacters;
};