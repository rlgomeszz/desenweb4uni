const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Doador = sequelize.define('Doador', {
  nome: { type: DataTypes.STRING(120), allowNull: false },
  documento: { type: DataTypes.STRING(20) },
  telefone: { type: DataTypes.STRING(30) },
  email: { type: DataTypes.STRING(160), validate: { isEmail: true } },
  endereco: { type: DataTypes.STRING(200) },
}, { tableName: 'doadores' });

module.exports = Doador;
