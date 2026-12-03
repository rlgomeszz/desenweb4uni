const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Alimento = sequelize.define('Alimento', {
  nome: { type: DataTypes.STRING(120), allowNull: false },
  unidadeMedida: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'kg' },
  perecivel: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'alimentos' });

module.exports = Alimento;
