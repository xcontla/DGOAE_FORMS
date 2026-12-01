import mongoose from "mongoose";
import logger from "./lib/logger.js";

export async function connectDB(uri) {
  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri);
  logger.info({ host: conn.connection.host, db: conn.connection.name }, "MongoDB conectado");
  return conn;
}

export function disconnectDB() {
  return mongoose.disconnect();
}
