const orderModel = require("../models/orderModel");

async function createOrder(req, res) {
  try {
    const { numeroPedido, valorTotal, dataCriacao, items } = req.body;
    if (!numeroPedido || valorTotal === undefined || !dataCriacao || !items) {
      return res.status(400).json({ error: "Campos obrigatórios ausentes: numeroPedido, valorTotal, dataCriacao, items." });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "O campo 'items' deve ser um array não vazio." });
    }
    const existing = await orderModel.findOrderById(numeroPedido);
    if (existing) {
      return res.status(409).json({ error: `Pedido '${numeroPedido}' já existe.` });
    }
    const order = await orderModel.createOrder(req.body);
    return res.status(201).json(order);
  } catch (error) {
    console.error("Erro ao criar pedido:", error.message);
    return res.status(500).json({ error: "Erro interno ao criar o pedido." });
  }
}

async function getOrderById(req, res) {
  try {
    const { orderId } = req.params;
    const order = await orderModel.findOrderById(orderId);
    if (!order) {
      return res.status(404).json({ error: `Pedido '${orderId}' não encontrado.` });
    }
    return res.status(200).json(order);
  } catch (error) {
    console.error("Erro ao buscar pedido:", error.message);
    return res.status(500).json({ error: "Erro interno ao buscar o pedido." });
  }
}

async function listOrders(req, res) {
  try {
    const orders = await orderModel.findAllOrders();
    return res.status(200).json(orders);
  } catch (error) {
    console.error("Erro ao listar pedidos:", error.message);
    return res.status(500).json({ error: "Erro interno ao listar os pedidos." });
  }
}

async function updateOrder(req, res) {
  try {
    const { orderId } = req.params;
    const { valorTotal, dataCriacao, items } = req.body;
    if (valorTotal === undefined || !dataCriacao || !items) {
      return res.status(400).json({ error: "Campos obrigatórios ausentes: valorTotal, dataCriacao, items." });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "O campo 'items' deve ser um array não vazio." });
    }
    const payload = { ...req.body, numeroPedido: orderId };
    const updated = await orderModel.updateOrder(orderId, payload);
    if (!updated) {
      return res.status(404).json({ error: `Pedido '${orderId}' não encontrado.` });
    }
    return res.status(200).json(updated);
  } catch (error) {
    console.error("Erro ao atualizar pedido:", error.message);
    return res.status(500).json({ error: "Erro interno ao atualizar o pedido." });
  }
}

async function deleteOrder(req, res) {
  try {
    const { orderId } = req.params;
    const deleted = await orderModel.deleteOrder(orderId);
    if (!deleted) {
      return res.status(404).json({ error: `Pedido '${orderId}' não encontrado.` });
    }
    return res.status(200).json({ message: `Pedido '${orderId}' deletado com sucesso.` });
  } catch (error) {
    console.error("Erro ao deletar pedido:", error.message);
    return res.status(500).json({ error: "Erro interno ao deletar o pedido." });
  }
}

module.exports = { createOrder, getOrderById, listOrders, updateOrder, deleteOrder };
