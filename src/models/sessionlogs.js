'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class SessionLogs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Campaigns, {
        foreignKey: 'campaign_id'
      });
      this.belongsTo(models.GameSessions, {
        foreignKey: 'session_id'
      });
      this.belongsTo(models.User, {
        foreignKey: 'user_id'
      });
      this.belongsTo(models.Character, {
        foreignKey: 'character_id'
      });
    }
  }
  SessionLogs.init({
    campaign_id: DataTypes.INTEGER,
    session_id: DataTypes.INTEGER,
    user_id: DataTypes.INTEGER,
    character_id: DataTypes.INTEGER,
    type: DataTypes.ENUM('chat', 'action', 'system'),
    visibility: DataTypes.ENUM('public', 'dm', 'private'),
    payload: DataTypes.JSONB
  }, {
    sequelize,
    modelName: 'SessionLogs',
  });
  return SessionLogs;
};