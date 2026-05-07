import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { prisma } from "./lib/prisma";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.send("T.W.O Cord backend is running");
});

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on("disconnect", (reason) => {
    console.log(`Socket disconnected: ${socket.id} (${reason})`);
  });
});

async function startServer() {
  if (process.env.DATABASE_URL) {
    await prisma.$connect();
    console.log("Database connection established");
  } else {
    console.warn("DATABASE_URL is not set; skipping database connection test");
  }

  httpServer.listen(port, () => {
    console.log(`T.W.O Cord backend listening on port ${port}`);
  });
}

startServer().catch(async (error) => {
  console.error("Failed to start server", error);
  await prisma.$disconnect().catch(() => undefined);
  process.exit(1);
});
