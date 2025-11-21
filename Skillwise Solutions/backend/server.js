import express from "express";
import cors from "cors";
import { initDB } from "./db.js";
import productRoutes from "./routes/products.js";

const startServer = async () => {
  const db = await initDB();
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/api/products", productRoutes(db));

  const PORT = 5000;
  app.listen(PORT, () => console.log("Server running on port", PORT));
};

startServer();
