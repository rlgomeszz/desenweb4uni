const path = require('path');
const express = require('express');
const session = require('express-session');
const cors = require('cors');
const { prepararContextoDasViews } = require('./middlewares/autenticacao');
const apiRoutes = require('./routes/api');
const webRoutes = require('./routes/web');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: process.env.SESSION_SECRET || 'segredo-apenas-para-desenvolvimento',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 4 },
}));

app.use('/api', cors(), apiRoutes);
app.use(prepararContextoDasViews);
app.use('/', webRoutes);

app.use((req, res) => {
  res.status(404).render('erro', { titulo: 'Página não encontrada', mensagemErro: 'A página que você procura não existe.' });
});

app.use((erro, req, res, next) => {
  console.error(erro);
  if (res.headersSent) return next(erro);
  return res.status(500).render('erro', { titulo: 'Erro', mensagemErro: 'Algo deu errado. Tente novamente em instantes.' });
});

module.exports = app;
