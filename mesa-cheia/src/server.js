require('dotenv').config();
const { sequelize } = require('./models');
const app = require('./app');

const PORTA = process.env.PORT || 3000;

async function iniciarServidor() {
  await sequelize.authenticate();
  await sequelize.sync();
  app.listen(PORTA, () => console.log(`Mesa Cheia rodando em http://localhost:${PORTA}`));
}

iniciarServidor().catch((erro) => {
  console.error('Não foi possível iniciar o servidor:', erro.message);
  process.exit(1);
});
