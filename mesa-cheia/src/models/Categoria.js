const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Categoria = sequelize.define('Categoria', {
  nome: { type: DataTypes.STRING(80), allowNull: false, unique: true },
  descricao: { type: DataTypes.STRING(200) },
}, {
  tableName: 'categorias',
  // Evita que o Sequelize singularize "Categoria" como "Categorium" nas associações.
  name: { singular: 'Categoria', plural: 'Categorias' },
});

module.exports = Categoria;
