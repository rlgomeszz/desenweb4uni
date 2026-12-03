const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const STATUS_VALIDOS = ['Pendente', 'Em transporte', 'Entregue', 'Cancelada'];

const Doacao = sequelize.define('Doacao', {
  dataDoacao: { type: DataTypes.DATEONLY, allowNull: false },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'Pendente',
    validate: { isIn: [STATUS_VALIDOS] },
  },
  observacao: { type: DataTypes.TEXT },
}, { tableName: 'doacoes' });

Doacao.STATUS_VALIDOS = STATUS_VALIDOS;

module.exports = Doacao;
