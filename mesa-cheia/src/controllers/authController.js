const bcrypt = require('bcryptjs');
const { sequelize, Usuario, Papel, Perfil } = require('../models');
const { UniqueConstraintError, ValidationError } = require('sequelize');

const PAPEL_PADRAO_DO_CADASTRO = 'voluntario';
const TAMANHO_MINIMO_SENHA = 6;

function mostrarLogin(req, res) {
  res.render('login', { titulo: 'Entrar', erro: null, email: '' });
}

async function autenticar(req, res) {
  const { email = '', senha = '' } = req.body;
  const usuario = await Usuario.findOne({ where: { email: email.trim().toLowerCase() }, include: [Papel] });
  const senhaCorreta = usuario && await bcrypt.compare(senha, usuario.senhaHash);

  if (!senhaCorreta) {
    return res.status(401).render('login', { titulo: 'Entrar', erro: 'E-mail ou senha incorretos.', email });
  }

  const destino = req.session.destinoAposLogin || '/';
  return req.session.regenerate((erro) => {
    if (erro) throw erro;
    req.session.usuario = { id: usuario.id, nome: usuario.nome, papel: usuario.Papel.nome };
    res.redirect(destino);
  });
}

function mostrarCadastro(req, res) {
  res.render('cadastro', { titulo: 'Criar conta', erro: null, dados: {} });
}

// Cadastro público: toda conta nova entra como voluntário; só um administrador muda o papel.
async function cadastrar(req, res) {
  const { nome = '', email = '', telefone = '', senha = '', confirmacaoDaSenha = '' } = req.body;
  const dados = { nome: nome.trim(), email: email.trim().toLowerCase(), telefone: telefone.trim() };
  const reexibir = (erro) => res.status(400).render('cadastro', { titulo: 'Criar conta', erro, dados });

  if (!dados.nome || !dados.email) return reexibir('Informe seu nome e e-mail.');
  if (senha.length < TAMANHO_MINIMO_SENHA) return reexibir(`A senha deve ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`);
  if (senha !== confirmacaoDaSenha) return reexibir('As senhas não são iguais.');

  const papel = await Papel.findOne({ where: { nome: PAPEL_PADRAO_DO_CADASTRO } });
  if (!papel) return reexibir('O sistema ainda não foi configurado. Peça à coordenação para rodar o seed.');

  try {
    await sequelize.transaction(async (transacao) => {
      const usuario = await Usuario.create(
        { nome: dados.nome, email: dados.email, senhaHash: await bcrypt.hash(senha, 10), papelId: papel.id },
        { transaction: transacao },
      );
      await Perfil.create({ usuarioId: usuario.id, telefone: dados.telefone || null }, { transaction: transacao });
    });
  } catch (erro) {
    if (erro instanceof UniqueConstraintError) return reexibir('Já existe uma conta com esse e-mail.');
    if (erro instanceof ValidationError) return reexibir(erro.errors.map((e) => e.message).join(' '));
    throw erro;
  }

  req.session.mensagem = { tipo: 'success', texto: 'Conta criada! Entre com seu e-mail e senha.' };
  return res.redirect('/login');
}

function sair(req, res) {
  req.session.destroy(() => res.redirect('/login'));
}

module.exports = { mostrarLogin, autenticar, mostrarCadastro, cadastrar, sair };
