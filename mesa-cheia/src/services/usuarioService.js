const bcrypt = require('bcryptjs');
const { Perfil } = require('../models');

const TAMANHO_MINIMO_SENHA = 6;

function validar(corpo, estaEditando) {
  if (!estaEditando && !corpo.senha) return 'Informe uma senha para o novo usuário.';
  if (corpo.senha && corpo.senha.length < TAMANHO_MINIMO_SENHA) {
    return `A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }
  return null;
}

async function prepararDados(dados, corpo) {
  if (dados.email) dados.email = dados.email.trim().toLowerCase();
  if (corpo.senha) dados.senhaHash = await bcrypt.hash(corpo.senha, 10);
}

// Mantém o perfil (relação 1-1) sincronizado com o formulário do usuário.
async function depoisDeSalvar(usuario, corpo, transacao) {
  const [perfil] = await Perfil.findOrCreate({ where: { usuarioId: usuario.id }, transaction: transacao });
  await perfil.update(
    { telefone: corpo.perfilTelefone || null, cargo: corpo.perfilCargo || null },
    { transaction: transacao },
  );
}

function podeExcluir(usuario, req) {
  if (usuario.id === req.session.usuario.id) return 'Você não pode excluir o seu próprio usuário.';
  return null;
}

module.exports = { validar, prepararDados, depoisDeSalvar, podeExcluir };
