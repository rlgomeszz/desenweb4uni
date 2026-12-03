const { formatarData } = require('../utils/objeto');
const usuarioService = require('../services/usuarioService');
const doacaoService = require('../services/doacaoService');

// Cada recurso descreve uma tela de CRUD: colunas da listagem, campos do formulário e associações.
const UNIDADES_DE_MEDIDA = ['kg', 'g', 'L', 'unidade', 'caixa', 'pacote'].map((unidade) => ({ valor: unidade, rotulo: unidade }));
const STATUS_DA_DOACAO = ['Pendente', 'Em transporte', 'Entregue', 'Cancelada'].map((status) => ({ valor: status, rotulo: status }));
const hoje = () => new Date().toISOString().slice(0, 10);

const recursos = {
  doacoes: {
    modelo: 'Doacao',
    titulo: 'Doações',
    singular: 'doação',
    icone: 'bi-box2-heart',
    grupo: 'Operação',
    incluir: ['Doador', 'Instituicao', { model: 'Alimento', as: 'alimentos', through: { attributes: ['quantidade'] } }],
    ordenarPor: [['dataDoacao', 'DESC'], ['id', 'DESC']],
    colunas: [
      { rotulo: 'Data', caminho: 'dataDoacao', formatar: formatarData },
      { rotulo: 'Doador', caminho: 'Doador.nome' },
      { rotulo: 'Instituição', caminho: 'Instituicao.nome' },
      {
        rotulo: 'Alimentos',
        caminho: 'alimentos',
        formatar: (alimentos = []) => alimentos
          .map((a) => `${a.nome} (${Number(a.ItemDoacao.quantidade)} ${a.unidadeMedida})`).join(', ') || '—',
      },
      {
        rotulo: 'Situação',
        caminho: 'status',
        selo: { Pendente: 'warning', 'Em transporte': 'info', Entregue: 'success', Cancelada: 'secondary' },
      },
    ],
    campos: [
      { nome: 'doadorId', rotulo: 'Doador', tipo: 'select', obrigatorio: true, origem: { modelo: 'Doador', rotulo: 'nome' } },
      { nome: 'instituicaoId', rotulo: 'Instituição que vai receber', tipo: 'select', obrigatorio: true, origem: { modelo: 'Instituicao', rotulo: 'nome' } },
      { nome: 'dataDoacao', rotulo: 'Data da doação', tipo: 'date', obrigatorio: true, padrao: hoje },
      { nome: 'status', rotulo: 'Situação', tipo: 'select', obrigatorio: true, opcoes: STATUS_DA_DOACAO, padrao: 'Pendente' },
      { nome: 'observacao', rotulo: 'Observações', tipo: 'textarea', largura: 12 },
      {
        nome: 'itens', rotulo: 'Alimentos doados', tipo: 'itens', persistir: false, largura: 12,
        ajuda: 'Preencha a quantidade apenas dos alimentos que fazem parte desta doação.',
        origem: { modelo: 'Alimento', rotulo: (alimento) => alimento.nome, unidade: 'unidadeMedida' },
      },
    ],
    servico: doacaoService,
  },

  doadores: {
    modelo: 'Doador',
    titulo: 'Doadores',
    singular: 'doador',
    icone: 'bi-shop',
    grupo: 'Cadastros',
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'Documento', caminho: 'documento' },
      { rotulo: 'Telefone', caminho: 'telefone' },
      { rotulo: 'E-mail', caminho: 'email' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome ou razão social', tipo: 'text', obrigatorio: true },
      { nome: 'documento', rotulo: 'CPF ou CNPJ', tipo: 'text' },
      { nome: 'telefone', rotulo: 'Telefone', tipo: 'tel' },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email' },
      { nome: 'endereco', rotulo: 'Endereço de coleta', tipo: 'text', largura: 12 },
    ],
  },

  instituicoes: {
    modelo: 'Instituicao',
    titulo: 'Instituições',
    singular: 'instituição',
    icone: 'bi-building-heart',
    grupo: 'Cadastros',
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'Responsável', caminho: 'responsavel' },
      { rotulo: 'Telefone', caminho: 'telefone' },
      { rotulo: 'Pessoas atendidas', caminho: 'pessoasAtendidas' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome da instituição', tipo: 'text', obrigatorio: true },
      { nome: 'responsavel', rotulo: 'Responsável', tipo: 'text', obrigatorio: true },
      { nome: 'telefone', rotulo: 'Telefone', tipo: 'tel' },
      { nome: 'pessoasAtendidas', rotulo: 'Pessoas atendidas por semana', tipo: 'number' },
      { nome: 'endereco', rotulo: 'Endereço de entrega', tipo: 'text', largura: 12 },
    ],
  },

  alimentos: {
    modelo: 'Alimento',
    titulo: 'Alimentos',
    singular: 'alimento',
    icone: 'bi-basket',
    grupo: 'Cadastros',
    incluir: ['Categoria'],
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'Categoria', caminho: 'Categoria.nome' },
      { rotulo: 'Unidade', caminho: 'unidadeMedida' },
      { rotulo: 'Perecível', caminho: 'perecivel', formatar: (valor) => (valor ? 'Sim' : 'Não') },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome do alimento', tipo: 'text', obrigatorio: true },
      { nome: 'categoriaId', rotulo: 'Categoria', tipo: 'select', obrigatorio: true, origem: { modelo: 'Categoria', rotulo: 'nome' } },
      { nome: 'unidadeMedida', rotulo: 'Unidade de medida', tipo: 'select', obrigatorio: true, opcoes: UNIDADES_DE_MEDIDA, padrao: 'kg' },
      {
        nome: 'perecivel', rotulo: 'Perecível', tipo: 'select', obrigatorio: true, padrao: 'false',
        opcoes: [{ valor: 'false', rotulo: 'Não' }, { valor: 'true', rotulo: 'Sim, precisa de entrega rápida' }],
      },
    ],
  },

  categorias: {
    modelo: 'Categoria',
    titulo: 'Categorias',
    singular: 'categoria',
    icone: 'bi-tags',
    grupo: 'Cadastros',
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'Descrição', caminho: 'descricao' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome da categoria', tipo: 'text', obrigatorio: true },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'text', largura: 12 },
    ],
  },

  usuarios: {
    modelo: 'Usuario',
    titulo: 'Usuários',
    singular: 'usuário',
    icone: 'bi-people',
    grupo: 'Administração',
    incluir: ['Papel', 'Perfil'],
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'E-mail', caminho: 'email' },
      { rotulo: 'Papel', caminho: 'Papel.nome', selo: { administrador: 'danger', gestor: 'primary', voluntario: 'success' } },
      { rotulo: 'Telefone', caminho: 'Perfil.telefone' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome completo', tipo: 'text', obrigatorio: true },
      { nome: 'email', rotulo: 'E-mail (usado no login)', tipo: 'email', obrigatorio: true },
      { nome: 'senha', rotulo: 'Senha', tipo: 'password', persistir: false, obrigatorioNaCriacao: true, ajuda: 'Ao editar, deixe em branco para manter a senha atual.' },
      {
        nome: 'papelId', rotulo: 'Papel de acesso', tipo: 'select', obrigatorio: true, origem: { modelo: 'Papel', rotulo: 'nome' },
        ajuda: 'Administrador: acesso total. Gestor: cadastros e doações. Voluntário: registra doações e consulta.',
      },
      { nome: 'perfilTelefone', rotulo: 'Telefone', tipo: 'tel', persistir: false, caminho: 'Perfil.telefone' },
      { nome: 'perfilCargo', rotulo: 'Cargo ou função', tipo: 'text', persistir: false, caminho: 'Perfil.cargo' },
    ],
    servico: usuarioService,
  },

  papeis: {
    modelo: 'Papel',
    titulo: 'Papéis',
    singular: 'papel',
    icone: 'bi-shield-lock',
    grupo: 'Administração',
    colunas: [
      { rotulo: 'Nome', caminho: 'nome' },
      { rotulo: 'Descrição', caminho: 'descricao' },
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome do papel', tipo: 'text', obrigatorio: true, ajuda: 'As permissões de cada papel ficam em src/config/permissoes.js.' },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'text', largura: 12 },
    ],
  },
};

module.exports = recursos;
