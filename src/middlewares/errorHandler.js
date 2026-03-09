function errorHandler(err, req, res, next) {
  console.error("Erro não tratado:", err.stack || err.message);
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido no corpo da requisição." });
  }
  return res.status(500).json({ error: "Erro interno inesperado no servidor." });
}

module.exports = errorHandler;
