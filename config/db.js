import pg from "pg";

const { Pool } = pg;
const pool = new Pool({
  host: "localhost",
  user: "postgres",
  password: "postgres",
  database: "books",
  port: 5432, //5432
});

export const query = async (text, params) => {
  return await pool.query(text, params)
};

export default pool;