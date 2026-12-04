'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class GameSessions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Campaigns, {
        foreignKey: 'campaign_id'
      });

      this.hasMany(models.SessionLogs, {
        foreignKey: 'session_id'
      });
    }
  }
  GameSessions.init({
    campaign_id: DataTypes.INTEGER,
    number: DataTypes.INTEGER,
    title: DataTypes.STRING,
    startedAt: DataTypes.DATE,
    endedAt: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'GameSessions',
  });
  return GameSessions;
};