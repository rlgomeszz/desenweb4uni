const { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } = require('sequelize');
const sequelize = require('../config/database');
const models = require('../models');
const recursos = require('../config/recursos');
const { obterValor, valorDoCampo } = require('../utils/objeto');

function montarIncludes(incluir = []) {
  return incluir.map((item) => (typeof item === 'string'
    ? { model: models[item] }
    : { ...item, model: models[item.model] }));
}

async function carregarOpcoesDosCampos(recurso) {
  const opcoes = {};
  for (const campo of recurso.campos) {
    if (campo.opcoes) {
      opcoes[campo.nome] = campo.opcoes;
    } else if (campo.origem) {
      const registros = await models[campo.origem.modelo].findAll({ order: [['nome', 'ASC']], raw: true });
      const rotulo = campo.origem.rotulo;
      opcoes[campo.nome] = registros.map((registro) => ({
        valor: registro.id,
        rotulo: typeof rotulo === 'function' ? rotulo(registro) : registro[rotulo],
        unidade: campo.origem.unidade ? registro[campo.origem.unidade] : undefined,
      }));
    }
  }
  return opcoes;
}

function extrairDadosDoModelo(recurso, corpo) {
  const dados = {};
  recurso.campos
    .filter((campo) => campo.persistir !== false)
    .forEach((campo) => {
      const valor = corpo[campo.nome];
      dados[campo.nome] = valor === '' || valor === undefined ? null : valor;
    });
  return dados;
}

function traduzirErro(erro) {
  if (erro instanceof UniqueConstraintError) return 'Já existe um registro com esse valor. Use outro nome ou e-mail.';
  if (erro instanceof ForeignKeyConstraintError) return 'Este registro está em uso por outros dados e não pode ser removido.';
  if (erro instanceof ValidationError) return erro.errors.map((e) => e.message).join(' ');
  return null;
}

function criarCrudController(chave) {
  const recurso = recursos[chave];
  const Modelo = models[recurso.modelo];
  const servico = recurso.servico || {};
  const incluir = montarIncludes(recurso.incluir);

  async function renderizarFormulario(res, { registro = {}, extras = {}, erro = null, estaEditando }) {
    const opcoes = await carregarOpcoesDosCampos(recurso);
    const verbo = estaEditando ? 'Editar' : 'Adicionar';
    res.render('crud/formulario', {
      titulo: `${verbo} ${recurso.singular}`,
      chave, recurso, registro, extras, erro, opcoes, estaEditando, valorDoCampo,
    });
  }

  async function buscarRegistroSimples(id) {
    const registro = await Modelo.findByPk(id, { include: incluir });
    return registro ? registro.get({ plain: true }) : null;
  }

  async function listar(req, res) {
    const registros = await Modelo.findAll({
      include: incluir,
      order: recurso.ordenarPor || [['id', 'ASC']],
    });
    res.render('crud/lista', {
      titulo: recurso.titulo,
      chave, recurso, obterValor,
      registros: registros.map((registro) => registro.get({ plain: true })),
    });
  }

  function mostrarFormularioDeCriacao(req, res) {
    return renderizarFormulario(res, { estaEditando: false });
  }

  async function mostrarFormularioDeEdicao(req, res) {
    const registro = await buscarRegistroSimples(req.params.id);
    if (!registro) return res.status(404).render('erro', { titulo: 'Não encontrado', mensagemErro: 'Registro não encontrado.' });
    const extras = servico.carregarExtras ? await servico.carregarExtras(registro) : {};
    return renderizarFormulario(res, { registro, extras, estaEditando: true });
  }

  async function salvar(req, res, registroExistente) {
    const estaEditando = Boolean(registroExistente);
    const corpo = req.body;
    const reexibirComErro = (mensagemErro) => renderizarFormulario(res, {
      registro: { ...corpo, id: registroExistente && registroExistente.id },
      extras: servico.extrairExtrasDoCorpo ? servico.extrairExtrasDoCorpo(corpo) : {},
      erro: mensagemErro,
      estaEditando,
    });

    const erroDeValidacao = servico.validar ? servico.validar(corpo, estaEditando) : null;
    if (erroDeValidacao) return reexibirComErro(erroDeValidacao);

    try {
      await sequelize.transaction(async (transacao) => {
        const dados = extrairDadosDoModelo(recurso, corpo);
        if (servico.prepararDados) await servico.prepararDados(dados, corpo);
        const registro = estaEditando
          ? await registroExistente.update(dados, { transaction: transacao })
          : await Modelo.create(dados, { transaction: transacao });
        if (servico.depoisDeSalvar) await servico.depoisDeSalvar(registro, corpo, transacao);
      });
    } catch (erro) {
      const mensagemErro = traduzirErro(erro);
      if (!mensagemErro) throw erro;
      return reexibirComErro(mensagemErro);
    }

    req.session.mensagem = { tipo: 'success', texto: `${capitalizar(recurso.singular)} ${estaEditando ? 'atualizado(a)' : 'cadastrado(a)'} com sucesso.` };
    return res.redirect(`/${chave}`);
  }

  function criar(req, res) {
    return salvar(req, res, null);
  }

  async function atualizar(req, res) {
    const registroExistente = await Modelo.findByPk(req.params.id);
    if (!registroExistente) return res.status(404).render('erro', { titulo: 'Não encontrado', mensagemErro: 'Registro não encontrado.' });
    return salvar(req, res, registroExistente);
  }

  async function excluir(req, res) {
    const registro = await Modelo.findByPk(req.params.id);
    if (!registro) return res.status(404).render('erro', { titulo: 'Não encontrado', mensagemErro: 'Registro não encontrado.' });

    const motivoDeBloqueio = servico.podeExcluir ? servico.podeExcluir(registro, req) : null;
    if (motivoDeBloqueio) {
      req.session.mensagem = { tipo: 'warning', texto: motivoDeBloqueio };
      return res.redirect(`/${chave}`);
    }

    try {
      await registro.destroy();
      req.session.mensagem = { tipo: 'success', texto: `${capitalizar(recurso.singular)} excluído(a) com sucesso.` };
    } catch (erro) {
      const mensagemErro = traduzirErro(erro);
      if (!mensagemErro) throw erro;
      req.session.mensagem = { tipo: 'danger', texto: mensagemErro };
    }
    return res.redirect(`/${chave}`);
  }

  return { listar, mostrarFormularioDeCriacao, mostrarFormularioDeEdicao, criar, atualizar, excluir };
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

module.exports = { criarCrudController };
