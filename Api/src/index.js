const fs = require("node:fs");
const path = require("node:path");

// Carrega o .env antes de qualquer módulo que leia process.env
const envPath = path.resolve(__dirname, "../.env");
if (fs.existsSync(envPath)) {
  process.loadEnvFile(envPath);
}

const express = require("express");
require("express-async-errors");
const routes = require("./routes");
const cors = require("./app/middlewares/cors");
const errorHandler = require("./app/middlewares/errorHandler");

const port = Number(process.env.PORT) || 3001;

const app = express();
app.use(express.json());
app.use(cors);
app.use(routes);
app.use(errorHandler);
app.listen(port, () => console.log(`Server started at http://localhost:${port}`));
