const { Pool } = require("pg");

const pool = new Pool({
  user: "postgres",       // tu usuario
  host: "localhost",      // servidor local
  database: "todolist",   // nombre de tu base
  password: "etahH55#55ouT!", // la que usas en psql
  port: 5432,
});

module.exports = pool;
