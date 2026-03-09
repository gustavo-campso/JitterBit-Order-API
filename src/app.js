const express = require("express");
const app = express();
const orderRoutes = require("./routes/orderRoutes");
const errorHandler = require("./middlewares/errorHandler");

app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ message: "Order API rodando com sucesso! 🚀" });
});

app.use("/order", orderRoutes);
app.use(errorHandler);

module.exports = app;
