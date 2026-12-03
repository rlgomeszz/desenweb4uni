const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Perfil = sequelize.define('Perfil', {
  telefone: { type: DataTypes.STRING(30) },
  cargo: { type: DataTypes.STRING(80) },
}, { tableName: 'perfis' });

module.exports = Perfil;
