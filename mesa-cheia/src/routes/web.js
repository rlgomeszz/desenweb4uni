const express = require('express');
const recursos = require('../config/recursos');
const { exigirLogin, redirecionarSeLogado } = require('../middlewares/autenticacao');
const { autorizar } = require('../middlewares/autorizacao');
const { criarCrudController } = require('../controllers/crudController');
const authController = require('../controllers/authController');
const { mostrarPainel } = require('../controllers/dashboardController');

const router = express.Router();

router.get('/login', redirecionarSeLogado, authController.mostrarLogin);
router.post('/login', redirecionarSeLogado, authController.autenticar);
router.get('/cadastro', redirecionarSeLogado, authController.mostrarCadastro);
router.post('/cadastro', redirecionarSeLogado, authController.cadastrar);
router.post('/sair', authController.sair);

// A partir daqui, todas as rotas exigem usuário autenticado.
router.use(exigirLogin);
router.get('/', mostrarPainel);

Object.keys(recursos).forEach((chave) => {
  const controller = criarCrudController(chave);
  const rotasDoRecurso = express.Router();

  rotasDoRecurso.get('/', autorizar(chave, 'listar'), controller.listar);
  rotasDoRecurso.get('/novo', autorizar(chave, 'criar'), controller.mostrarFormularioDeCriacao);
  rotasDoRecurso.post('/', autorizar(chave, 'criar'), controller.criar);
  rotasDoRecurso.get('/:id/editar', autorizar(chave, 'editar'), controller.mostrarFormularioDeEdicao);
  rotasDoRecurso.post('/:id', autorizar(chave, 'editar'), controller.atualizar);
  rotasDoRecurso.post('/:id/excluir', autorizar(chave, 'excluir'), controller.excluir);

  router.use(`/${chave}`, rotasDoRecurso);
});

module.exports = router;
