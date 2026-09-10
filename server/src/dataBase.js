import mysql from 'mysql';

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'User.root@mysqlserver2026',
  database: 'enciclolixo_main_database'
});