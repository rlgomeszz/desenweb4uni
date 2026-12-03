require('dotenv').config();
const { Sequelize } = require('sequelize');

// Dados do projeto no Supabase (Session pooler). A senha vem do arquivo .env.
const DADOS_DO_SUPABASE = {
  host: 'aws-0-us-west-2.pooler.supabase.com',
  port: 5432,
  database: 'postgres',
  user: 'postgres.ghdhdhtzkrrgdbuzzmqb',
};

const usarSsl = process.env.DATABASE_SSL !== 'false';
const opcoes = {
  dialect: 'postgres',
  logging: false,
  define: { underscored: true },
  dialectOptions: usarSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {},
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, opcoes)
  : new Sequelize(DADOS_DO_SUPABASE.database, DADOS_DO_SUPABASE.user, process.env.DB_PASSWORD, {
      ...opcoes,
      host: DADOS_DO_SUPABASE.host,
      port: DADOS_DO_SUPABASE.port,
    });

module.exports = sequelize;
