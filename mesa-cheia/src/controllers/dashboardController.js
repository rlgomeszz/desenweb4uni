const { Doacao, Doador, Instituicao } = require('../models');

async function mostrarPainel(req, res) {
  const [doacoesPendentes, doacoesEntregues, totalDoadores, totalInstituicoes] = await Promise.all([
    Doacao.count({ where: { status: ['Pendente', 'Em transporte'] } }),
    Doacao.count({ where: { status: 'Entregue' } }),
    Doador.count(),
    Instituicao.count(),
  ]);

  const ultimasDoacoes = (await Doacao.findAll({
    include: [Doador, Instituicao],
    order: [['dataDoacao', 'DESC'], ['id', 'DESC']],
    limit: 5,
  })).map((doacao) => doacao.get({ plain: true }));

  res.render('dashboard', {
    titulo: 'Painel',
    indicadores: { doacoesPendentes, doacoesEntregues, totalDoadores, totalInstituicoes },
    ultimasDoacoes,
  });
}

module.exports = { mostrarPainel };
