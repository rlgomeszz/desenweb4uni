const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Tabela intermediária da relação N-N entre Doacao e Alimento.
const ItemDoacao = sequelize.define('ItemDoacao', {
  quantidade: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0.01 } },
}, { tableName: 'itens_doacao' });

module.exports = ItemDoacao;
