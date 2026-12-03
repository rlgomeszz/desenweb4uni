function exigirLogin(req, res, next) {
  if (req.session.usuario) return next();
  req.session.destinoAposLogin = req.originalUrl;
  return res.redirect('/login');
}

function redirecionarSeLogado(req, res, next) {
  if (req.session.usuario) return res.redirect('/');
  return next();
}

// Disponibiliza dados da sessão e helpers para todas as views.
function prepararContextoDasViews(req, res, next) {
  const usuario = req.session.usuario || null;
  const recursos = require('../config/recursos');
  const { possuiPermissao } = require('../config/permissoes');

  res.locals.usuario = usuario;
  res.locals.rotaAtual = req.path;
  res.locals.recursos = recursos;
  res.locals.podeFazer = (recurso, acao) => Boolean(usuario) && possuiPermissao(usuario.papel, recurso, acao);
  res.locals.mensagem = req.session.mensagem || null;
  delete req.session.mensagem;
  next();
}

module.exports = { exigirLogin, redirecionarSeLogado, prepararContextoDasViews };
