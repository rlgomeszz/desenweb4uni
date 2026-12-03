const { ItemDoacao } = require('../models');

const PREFIXO_CAMPO_QUANTIDADE = 'quantidade_';

function extrairItens(corpo) {
  return Object.keys(corpo)
    .filter((chave) => chave.startsWith(PREFIXO_CAMPO_QUANTIDADE))
    .map((chave) => ({
      alimentoId: Number(chave.replace(PREFIXO_CAMPO_QUANTIDADE, '')),
      quantidade: Number(String(corpo[chave]).replace(',', '.')),
    }))
    .filter((item) => item.quantidade > 0);
}

function validar(corpo) {
  if (extrairItens(corpo).length === 0) return 'Informe a quantidade de pelo menos um alimento.';
  return null;
}

// Regrava os itens da doação (relação N-N com quantidade).
async function depoisDeSalvar(doacao, corpo, transacao) {
  await ItemDoacao.destroy({ where: { doacaoId: doacao.id }, transaction: transacao });
  const itens = extrairItens(corpo).map((item) => ({ ...item, doacaoId: doacao.id }));
  await ItemDoacao.bulkCreate(itens, { transaction: transacao });
}

// Quantidades já gravadas, indexadas por alimento, para preencher o formulário de edição.
async function carregarExtras(doacao) {
  const itens = await ItemDoacao.findAll({ where: { doacaoId: doacao.id }, raw: true });
  const quantidades = {};
  itens.forEach((item) => { quantidades[item.alimentoId] = Number(item.quantidade); });
  return { quantidades };
}

// Quantidades digitadas no formulário, usadas para reexibi-lo quando há erro de validação.
function extrairExtrasDoCorpo(corpo) {
  const quantidades = {};
  extrairItens(corpo).forEach((item) => { quantidades[item.alimentoId] = item.quantidade; });
  return { quantidades };
}

module.exports = { validar, depoisDeSalvar, carregarExtras, extrairExtrasDoCorpo };
