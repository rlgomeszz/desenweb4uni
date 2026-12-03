const { Alimento, Categoria } = require('../models');

// Endpoint público e somente leitura consumido pelo app React.
async function listarAlimentos(req, res) {
  const alimentos = await Alimento.findAll({
    include: [{ model: Categoria, attributes: ['id', 'nome'] }],
    order: [['nome', 'ASC']],
  });
  res.json(alimentos);
}

module.exports = { listarAlimentos };
