const sequelize = require('../config/database');
const Papel = require('./Papel');
const Usuario = require('./Usuario');
const Perfil = require('./Perfil');
const Categoria = require('./Categoria');
const Alimento = require('./Alimento');
const Doador = require('./Doador');
const Instituicao = require('./Instituicao');
const Doacao = require('./Doacao');
const ItemDoacao = require('./ItemDoacao');

// 1-N: um papel possui vários usuários
Papel.hasMany(Usuario, { foreignKey: { name: 'papelId', allowNull: false }, onDelete: 'RESTRICT' });
Usuario.belongsTo(Papel, { foreignKey: { name: 'papelId', allowNull: false } });

// 1-1: cada usuário possui um perfil
Usuario.hasOne(Perfil, { foreignKey: { name: 'usuarioId', allowNull: false, unique: true }, onDelete: 'CASCADE' });
Perfil.belongsTo(Usuario, { foreignKey: { name: 'usuarioId', allowNull: false } });

// 1-N: uma categoria agrupa vários alimentos
Categoria.hasMany(Alimento, { foreignKey: { name: 'categoriaId', allowNull: false }, onDelete: 'RESTRICT' });
Alimento.belongsTo(Categoria, { foreignKey: { name: 'categoriaId', allowNull: false } });

// 1-N: um doador faz várias doações
Doador.hasMany(Doacao, { foreignKey: { name: 'doadorId', allowNull: false }, onDelete: 'RESTRICT' });
Doacao.belongsTo(Doador, { foreignKey: { name: 'doadorId', allowNull: false } });

// 1-N: uma instituição recebe várias doações
Instituicao.hasMany(Doacao, { foreignKey: { name: 'instituicaoId', allowNull: false }, onDelete: 'RESTRICT' });
Doacao.belongsTo(Instituicao, { foreignKey: { name: 'instituicaoId', allowNull: false } });

// N-N: uma doação tem vários alimentos e um alimento aparece em várias doações
Doacao.belongsToMany(Alimento, { through: ItemDoacao, as: 'alimentos', foreignKey: 'doacaoId', otherKey: 'alimentoId' });
Alimento.belongsToMany(Doacao, { through: ItemDoacao, as: 'doacoes', foreignKey: 'alimentoId', otherKey: 'doacaoId' });

module.exports = { sequelize, Papel, Usuario, Perfil, Categoria, Alimento, Doador, Instituicao, Doacao, ItemDoacao };
