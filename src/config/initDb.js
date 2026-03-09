const pool = require("./database");

async function initDatabase() {
  const createOrdersTable = `
    CREATE TABLE IF NOT EXISTS orders (
      "orderId"       VARCHAR(255) PRIMARY KEY,
      "value"         NUMERIC(15, 2) NOT NULL,
      "creationDate"  TIMESTAMPTZ NOT NULL
    );
  `;

  const createItemsTable = `
    CREATE TABLE IF NOT EXISTS items (
      id          SERIAL PRIMARY KEY,
      "orderId"   VARCHAR(255) NOT NULL REFERENCES orders("orderId") ON DELETE CASCADE,
      "productId" INTEGER NOT NULL,
      "quantity"  INTEGER NOT NULL,
      "price"     NUMERIC(15, 2) NOT NULL
    );
  `;

  try {
    await pool.query(createOrdersTable);
    console.log(' Tabela "orders" verificada/criada.');
    await pool.query(createItemsTable);
    console.log(' Tabela "items" verificada/criada.');
  } catch (error) {
    console.error(" Erro ao inicializar as tabelas:", error.message);
    throw error;
  }
}

module.exports = { initDatabase };
