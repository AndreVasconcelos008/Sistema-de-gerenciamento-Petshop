const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "petshop_db",
  password: "407011",
  port: 5432,
});

module.exports = pool;