# Mesa Cheia

## Problema
Supermercados, padarias e feiras descartam alimentos próprios para consumo, enquanto cozinhas solidárias e
instituições de apoio têm dificuldade de saber **quem doa, o quê, quando e para onde vai**. A coordenação costuma
ser feita por mensagens e planilhas soltas, e as doações se perdem.

## Solução
O **Mesa Cheia** centraliza o cadastro de doadores, instituições e alimentos e registra cada doação
(com os alimentos e quantidades) até a entrega. Cada pessoa da equipe acessa só o que o seu papel permite.

## Tecnologias
Node.js, Express 5, Sequelize 6, PostgreSQL (Supabase), EJS, HTML, CSS, JavaScript, Bootstrap 5,
express-session + bcryptjs (login). App extra: React + Vite.

## Models e associações
| Model | Associação |
|---|---|
| Papel | **1-N** com Usuario |
| Usuario | **1-1** com Perfil |
| Perfil | pertence a Usuario |
| Categoria | **1-N** com Alimento |
| Alimento | **N-N** com Doacao (tabela `ItemDoacao`, com `quantidade`) |
| Doador | **1-N** com Doacao |
| Instituicao | **1-N** com Doacao |
| Doacao | N-N com Alimento |
| ItemDoacao | tabela intermediária da N-N |

CRUD completo (listar, criar, editar, excluir) para: doações, doadores, instituições, alimentos, categorias,
usuários (inclui o perfil 1-1 no mesmo formulário) e papéis.

## Autenticação e autorização
- **Login:** e-mail e senha (hash com bcrypt), sessão em cookie `httpOnly`. Rotas internas redirecionam para `/login`.
- **Autorização por papel (RBAC):** a matriz fica em `src/config/permissoes.js` (papel → recurso → ações).
  O middleware `autorizar(recurso, acao)` bloqueia a rota (HTTP 403) e as views escondem menus e botões sem permissão.

| Papel | Acesso |
|---|---|
| administrador | tudo, incluindo usuários e papéis |
| gestor | CRUD de doações, doadores, instituições, alimentos e categorias |
| voluntario | registra/edita doações; só consulta os demais cadastros |

## Contas e papéis
- **Cadastro público:** qualquer pessoa cria conta em `/cadastro`; a conta nova entra como **voluntário**.
- **Quem define os papéis:** o administrador abre *Administração > Usuários* e escolhe se cada pessoa é
  administrador, gestor ou voluntário (também pode cadastrar usuários direto, editar e excluir).
- A mudança de papel vale no próximo login da pessoa.

## Como rodar
1. **Supabase:** host, porta, banco e usuário já estão em `src/config/database.js`. Abra o arquivo `.env` e troque `COLE_SUA_SENHA_AQUI` pela senha do banco.
2. **Back-end**
   ```bash
   npm install
   npm run seed              # cria tabelas, papéis, usuários e dados de exemplo
   npm start                 # http://localhost:3000
   ```
3. **App React** (lista os alimentos via `GET /api/alimentos`)
   ```bash
   cd frontend-react
   cp .env.example .env
   npm install
   npm run dev               # http://localhost:5173
   ```

## Usuários de exemplo (criados pelo seed)
| E-mail | Senha | Papel |
|---|---|---|
| admin@mesacheia.com | admin123 | administrador |
| gestor@mesacheia.com | gestor123 | gestor |
| voluntario@mesacheia.com | voluntario123 | voluntario |

Troque essas senhas antes de qualquer uso real.

## Organização do código
```
src/
  config/        database, recursos (telas de CRUD) e permissoes
  models/        um arquivo por model + index.js com as associações
  controllers/   crudController (genérico), auth, dashboard, api
  services/      regras específicas (usuário/perfil, itens da doação)
  middlewares/   autenticacao e autorizacao
  routes/        web.js e api.js
  views/         telas EJS (login, painel, lista e formulário de CRUD)
  seeders/       dados iniciais
frontend-react/  app extra em React
```
