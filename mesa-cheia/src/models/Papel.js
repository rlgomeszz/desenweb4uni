const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Papel = sequelize.define('Papel', {
  nome: { type: DataTypes.STRING(40), allowNull: false, unique: true },
  descricao: { type: DataTypes.STRING(200) },
}, { tableName: 'papeis' });

module.exports = Papel;
