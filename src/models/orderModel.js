const pool = require("../config/database");

function mapRequestToOrder(body) {
  return {
    orderId: body.numeroPedido,
    value: body.valorTotal,
    creationDate: new Date(body.dataCriacao),
    items: (body.items || []).map((item) => ({
      productId: parseInt(item.idItem, 10),
      quantity: item.quantidadeItem,
      price: item.valorItem,
    })),
  };
}

async function createOrder(body) {
  const order = mapRequestToOrder(body);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO orders ("orderId", "value", "creationDate") VALUES ($1, $2, $3)`,
      [order.orderId, order.value, order.creationDate]
    );
    for (const item of order.items) {
      await client.query(
        `INSERT INTO items ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)`,
        [order.orderId, item.productId, item.quantity, item.price]
      );
    }
    await client.query("COMMIT");
    return await findOrderById(order.orderId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function findOrderById(orderId) {
  const orderResult = await pool.query(
    `SELECT * FROM orders WHERE "orderId" = $1`,
    [orderId]
  );
  if (orderResult.rows.length === 0) return null;
  const itemsResult = await pool.query(
    `SELECT "productId", "quantity", "price" FROM items WHERE "orderId" = $1`,
    [orderId]
  );
  const order = orderResult.rows[0];
  order.items = itemsResult.rows;
  return order;
}

async function findAllOrders() {
  const ordersResult = await pool.query(`SELECT * FROM orders ORDER BY "creationDate" DESC`);
  const itemsResult = await pool.query(`SELECT * FROM items`);
  return ordersResult.rows.map((order) => ({
    ...order,
    items: itemsResult.rows.filter((item) => item.orderId === order.orderId),
  }));
}

async function updateOrder(orderId, body) {
  const order = mapRequestToOrder(body);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      `UPDATE orders SET "value" = $1, "creationDate" = $2 WHERE "orderId" = $3`,
      [order.value, order.creationDate, orderId]
    );
    if (result.rowCount === 0) {
      await client.query("ROLLBACK");
      return null;
    }
    await client.query(`DELETE FROM items WHERE "orderId" = $1`, [orderId]);
    for (const item of order.items) {
      await client.query(
        `INSERT INTO items ("orderId", "productId", "quantity", "price") VALUES ($1, $2, $3, $4)`,
        [orderId, item.productId, item.quantity, item.price]
      );
    }
    await client.query("COMMIT");
    return await findOrderById(orderId);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function deleteOrder(orderId) {
  const result = await pool.query(`DELETE FROM orders WHERE "orderId" = $1`, [orderId]);
  return result.rowCount > 0;
}

module.exports = { createOrder, findOrderById, findAllOrders, updateOrder, deleteOrder };
