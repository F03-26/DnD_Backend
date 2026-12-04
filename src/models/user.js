'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.Campaigns, {
        foreignKey: 'dmId'
      });

      this.hasMany(models.Character, {
        foreignKey: 'uid'
      });

      this.hasMany(models.SessionLogs, {
        foreignKey: 'user_id'
      });

      this.belongsToMany(models.Campaigns, {through: models.CampaignMembers, foreignKey: 'user_id', otherKey: 'campaign_id'})
    }
  }
  User.init({
    username: DataTypes.STRING,
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    role: DataTypes.STRING
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};