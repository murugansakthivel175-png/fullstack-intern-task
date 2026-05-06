const knex = require('knex');

const db = knex({
  client: 'sqlite3',
  connection: {
    filename: './database.sqlite' // Indha file-il thaan data save aagum
  },
  useNullAsDefault: true // SQLite-kku idhu thevai
});

module.exports = db;