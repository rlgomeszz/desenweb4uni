const { possuiPermissao } = require('../config/permissoes');

// Só deixa a requisição seguir se o papel do usuário permite a ação sobre o recurso.
function autorizar(recurso, acao) {
  return (req, res, next) => {
    const { papel } = req.session.usuario;
    if (possuiPermissao(papel, recurso, acao)) return next();
    return res.status(403).render('acesso-negado', { titulo: 'Acesso negado', recurso, acao });
  };
}

module.exports = { autorizar };
