import { createServer } from "node:http";
import { Server } from "socket.io";
import dotenv from "dotenv";

dotenv.config();

import { createApp } from "./src/app.ts";
import { createRoutes } from "./src/module/poll/poll.route.ts";
import authRoutes from "./src/module/admin/auth.routes.ts";
import commonDB from "./src/common/config/db.ts"

async function main(){

  await commonDB();
  const app = createApp();
  const server = createServer(app);
  
  const io = new Server(server, {
    cors: {
      origin: process.env.VITE_CLIENT_URL,
    },
  });
  
  app.use("/api", authRoutes);
  app.use("/api", createRoutes(io));
  
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);
  });
  
  const PORT = 8080;
  
  server.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
  });
}

main();
