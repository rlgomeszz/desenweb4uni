// Matriz de autorização: papel -> recurso -> ações permitidas.
// O curinga '*' libera todos os recursos para o papel.
const TODAS_AS_ACOES = ['listar', 'criar', 'editar', 'excluir'];

const permissoesPorPapel = {
  administrador: {
    '*': TODAS_AS_ACOES,
  },
  gestor: {
    doacoes: TODAS_AS_ACOES,
    doadores: TODAS_AS_ACOES,
    instituicoes: TODAS_AS_ACOES,
    alimentos: TODAS_AS_ACOES,
    categorias: TODAS_AS_ACOES,
  },
  voluntario: {
    doacoes: ['listar', 'criar', 'editar'],
    doadores: ['listar'],
    instituicoes: ['listar'],
    alimentos: ['listar'],
    categorias: ['listar'],
  },
};

function obterAcoesPermitidas(nomeDoPapel, recurso) {
  const permissoes = permissoesPorPapel[nomeDoPapel];
  if (!permissoes) return [];
  return permissoes[recurso] || permissoes['*'] || [];
}

function possuiPermissao(nomeDoPapel, recurso, acao) {
  return obterAcoesPermitidas(nomeDoPapel, recurso).includes(acao);
}

module.exports = { permissoesPorPapel, possuiPermissao };
