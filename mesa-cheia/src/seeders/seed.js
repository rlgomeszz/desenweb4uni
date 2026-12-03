require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Papel, Usuario, Perfil, Categoria, Alimento, Doador, Instituicao, Doacao, ItemDoacao } = require('../models');

async function criarUsuario({ nome, email, senha, nomeDoPapel, cargo }) {
  const papel = await Papel.findOne({ where: { nome: nomeDoPapel } });
  const [usuario] = await Usuario.findOrCreate({
    where: { email },
    defaults: { nome, senhaHash: await bcrypt.hash(senha, 10), papelId: papel.id },
  });
  await Perfil.findOrCreate({ where: { usuarioId: usuario.id }, defaults: { cargo } });
}

async function popularBanco() {
  await sequelize.sync();

  const descricaoDosPapeis = {
    administrador: 'Acesso total, incluindo usuários e papéis',
    gestor: 'Gerencia doações, doadores, instituições e alimentos',
    voluntario: 'Registra doações e consulta cadastros',
  };
  for (const [nome, descricao] of Object.entries(descricaoDosPapeis)) {
    await Papel.findOrCreate({ where: { nome }, defaults: { descricao } });
  }

  await criarUsuario({ nome: 'Ana Administradora', email: 'admin@mesacheia.com', senha: 'admin123', nomeDoPapel: 'administrador', cargo: 'Coordenação geral' });
  await criarUsuario({ nome: 'Gabriel Gestor', email: 'gestor@mesacheia.com', senha: 'gestor123', nomeDoPapel: 'gestor', cargo: 'Gestão de doações' });
  await criarUsuario({ nome: 'Vera Voluntária', email: 'voluntario@mesacheia.com', senha: 'voluntario123', nomeDoPapel: 'voluntario', cargo: 'Apoio na triagem' });

  await criarUsuario({ nome: 'Marcos Gestor', email: 'marcos@mesacheia.com', senha: 'gestor123', nomeDoPapel: 'gestor', cargo: 'Logística de entregas' });
  await criarUsuario({ nome: 'Julia Voluntária', email: 'julia@mesacheia.com', senha: 'voluntario123', nomeDoPapel: 'voluntario', cargo: 'Coleta de doações' });
  await criarUsuario({ nome: 'Pedro Voluntário', email: 'pedro@mesacheia.com', senha: 'voluntario123', nomeDoPapel: 'voluntario', cargo: 'Entregas' });

  const nomesDasCategorias = ['Grãos e cereais', 'Hortifrúti', 'Laticínios', 'Enlatados', 'Panificados'];
  const categorias = {};
  for (const nome of nomesDasCategorias) {
    [categorias[nome]] = await Categoria.findOrCreate({ where: { nome } });
  }

  const alimentosIniciais = [
    ['Arroz', 'Grãos e cereais', 'kg', false],
    ['Feijão', 'Grãos e cereais', 'kg', false],
    ['Banana', 'Hortifrúti', 'kg', true],
    ['Tomate', 'Hortifrúti', 'kg', true],
    ['Leite integral', 'Laticínios', 'L', true],
    ['Sardinha em lata', 'Enlatados', 'unidade', false],
    ['Pão francês', 'Panificados', 'unidade', true],
    ['Macarrão', 'Grãos e cereais', 'pacote', false],
    ['Óleo de soja', 'Enlatados', 'unidade', false],
    ['Iogurte', 'Laticínios', 'unidade', true],
    ['Laranja', 'Hortifrúti', 'kg', true],
  ];
  const alimentos = {};
  for (const [nome, nomeDaCategoria, unidadeMedida, perecivel] of alimentosIniciais) {
    [alimentos[nome]] = await Alimento.findOrCreate({
      where: { nome },
      defaults: { unidadeMedida, perecivel, categoriaId: categorias[nomeDaCategoria].id },
    });
  }

  const doadoresIniciais = [
    ['Supermercado Boa Compra', '12.345.678/0001-90', '(81) 3333-1000', 'contato@boacompra.com', 'Av. Bernardo Vieira de Melo, 1500, Jaboatão dos Guararapes'],
    ['Padaria Pão Quente', '23.456.789/0001-01', '(81) 3333-2000', 'padaria@paoquente.com', 'Rua da Aurora, 220, Recife'],
    ['Hortifruti Sabor da Terra', '34.567.890/0001-12', '(81) 3333-3000', 'vendas@sabordaterra.com', 'Ceasa-PE, Box 45, Recife'],
    ['Restaurante Sabor do Mar', '45.678.901/0001-23', '(81) 3333-4000', 'gerencia@sabordomar.com', 'Av. Boa Viagem, 3000, Recife'],
    ['Maria das Graças', '123.456.789-00', '(81) 98888-5000', 'maria.gracas@email.com', 'Rua do Sol, 78, Piedade'],
    ['Mercadinho Bom Preço', '56.789.012/0001-34', '(81) 3333-6000', 'bompreco@mercadinho.com', 'Rua Nova, 12, Candeias'],
  ];
  const doadores = {};
  for (const [nome, documento, telefone, email, endereco] of doadoresIniciais) {
    [doadores[nome]] = await Doador.findOrCreate({ where: { nome }, defaults: { documento, telefone, email, endereco } });
  }

  const instituicoesIniciais = [
    ['Cozinha Solidária Esperança', 'Dona Marlene', '(81) 99999-2000', 'Rua das Flores, 45, Piedade', 180],
    ['Lar dos Idosos São José', 'Irmã Teresa', '(81) 99999-3000', 'Rua São José, 300, Candeias', 60],
    ['Associação Mãos Amigas', 'Carlos Henrique', '(81) 99999-4000', 'Av. Mascarenhas de Morais, 900, Recife', 250],
    ['Casa de Apoio Criança Feliz', 'Patrícia Lima', '(81) 99999-5000', 'Rua das Palmeiras, 15, Prazeres', 90],
    ['Abrigo Novo Amanhecer', 'Seu Raimundo', '(81) 99999-6000', 'Rua do Porto, 8, Olinda', 70],
  ];
  const instituicoes = {};
  for (const [nome, responsavel, telefone, endereco, pessoasAtendidas] of instituicoesIniciais) {
    [instituicoes[nome]] = await Instituicao.findOrCreate({ where: { nome }, defaults: { responsavel, telefone, endereco, pessoasAtendidas } });
  }

  const doacoesIniciais = [
    ['Doação de excedentes do fim de semana.', 'Supermercado Boa Compra', 'Cozinha Solidária Esperança', 'Entregue', [['Arroz', 30], ['Banana', 12.5]]],
    ['Pães do dia anterior.', 'Padaria Pão Quente', 'Lar dos Idosos São José', 'Entregue', [['Pão francês', 120], ['Leite integral', 20]]],
    ['Frutas e verduras da Ceasa.', 'Hortifruti Sabor da Terra', 'Associação Mãos Amigas', 'Em transporte', [['Tomate', 45], ['Banana', 30]]],
    ['Enlatados e grãos para a semana.', 'Mercadinho Bom Preço', 'Casa de Apoio Criança Feliz', 'Pendente', [['Sardinha em lata', 60], ['Feijão', 25], ['Arroz', 40]]],
    ['Doação pessoal de alimentos básicos.', 'Maria das Graças', 'Abrigo Novo Amanhecer', 'Pendente', [['Feijão', 10], ['Arroz', 10]]],
    ['Sobras de produção do almoço.', 'Restaurante Sabor do Mar', 'Cozinha Solidária Esperança', 'Cancelada', [['Pão francês', 50]]],
  ];
  for (const [observacao, nomeDoDoador, nomeDaInstituicao, status, itens] of doacoesIniciais) {
    const [doacao, foiCriada] = await Doacao.findOrCreate({
      where: { observacao },
      defaults: { dataDoacao: new Date(), status, doadorId: doadores[nomeDoDoador].id, instituicaoId: instituicoes[nomeDaInstituicao].id },
    });
    if (foiCriada) {
      await ItemDoacao.bulkCreate(itens.map(([nomeDoAlimento, quantidade]) => ({ doacaoId: doacao.id, alimentoId: alimentos[nomeDoAlimento].id, quantidade })));
    }
  }

  console.log('Banco populado com sucesso.');
  await sequelize.close();
}

popularBanco().catch((erro) => {
  console.error('Falha ao popular o banco:', erro);
  process.exit(1);
});
