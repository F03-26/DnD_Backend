'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class CampaignMembers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Campaigns, {
        foreignKey: 'campaign_id'
      });
      this.belongsTo(models.User, {
        foreignKey: 'user_id'
      });
    }
  }
  CampaignMembers.init({
    campaign_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    role: DataTypes.ENUM('dm', 'player', 'co_dm', 'spectator'),
    joinedAt: DataTypes.DATE
  }, {
    sequelize,
    modelName: 'CampaignMembers',
  });
  return CampaignMembers;
};