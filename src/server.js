require("dotenv").config();
const app = require("./app");
const { initDatabase } = require("./config/initDb");

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`\n Servidor rodando em http://localhost:${PORT}`);
      console.log("  Endpoints disponíveis:");
      console.log(`   POST   http://localhost:${PORT}/order`);
      console.log(`   GET    http://localhost:${PORT}/order/list`);
      console.log(`   GET    http://localhost:${PORT}/order/:orderId`);
      console.log(`   PUT    http://localhost:${PORT}/order/:orderId`);
      console.log(`   DELETE http://localhost:${PORT}/order/:orderId\n`);
    });
  } catch (error) {
    console.error(" Falha ao iniciar o servidor:", error.message);
    process.exit(1);
  }
}

startServer();
