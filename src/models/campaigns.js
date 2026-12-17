'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Campaigns extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.User, {
        foreignKey: 'dmId'}
      );

      this.hasMany(models.GameSessions, {
        foreignKey: 'campaign_id'
      });

      this.hasMany(models.SessionLogs, {
        foreignKey: 'campaign_id'
      });

      this.hasMany(models.CampaignMembers, {
        foreignKey: 'campaign_id',
        as: 'members'
      });

      this.hasMany(models.CampaignCharacters, {
        foreignKey: 'campaign_id',
        as: 'characters'
      });

      this.belongsToMany(models.User, {through: models.CampaignMembers, foreignKey: 'campaign_id', otherKey: 'user_id'})
      this.belongsToMany(models.Character, {through: models.CampaignCharacters, foreignKey: 'campaign_id', otherKey: 'character_id'})
    }
  }
  Campaigns.init({
    name: DataTypes.STRING,
    description: DataTypes.TEXT,
    dmId: DataTypes.INTEGER,
    inviteCode: DataTypes.STRING,
    status: DataTypes.ENUM('active', 'paused', 'finished'),
    maxPlayers: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Campaigns',
  });
  return Campaigns;
};