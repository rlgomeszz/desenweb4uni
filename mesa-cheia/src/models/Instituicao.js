const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Instituicao = sequelize.define('Instituicao', {
  nome: { type: DataTypes.STRING(120), allowNull: false },
  responsavel: { type: DataTypes.STRING(120), allowNull: false },
  telefone: { type: DataTypes.STRING(30) },
  endereco: { type: DataTypes.STRING(200) },
  pessoasAtendidas: { type: DataTypes.INTEGER, validate: { min: 0 } },
}, { tableName: 'instituicoes' });

module.exports = Instituicao;
