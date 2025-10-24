import express from "express";
import { WebSocketServer } from "ws";
import http from "http";

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static("public"));

let users = new Map(); // WebSocket → {name, color}

function broadcast(message, except = null) {
  for (const client of wss.clients) {
    if (client.readyState === 1 && client !== except) {
      client.send(JSON.stringify(message));
    }
  }
}

wss.on("connection", (ws) => {
  console.log("Новое подключение!");

  ws.on("message", (data) => {
    const msg = JSON.parse(data);

    // 1. Пользователь представляется
    if (msg.type === "intro") {
      users.set(ws, { name: msg.name, color: msg.color });
      const names = Array.from(users.values()).map((u) => u.name);

      // Отправляем приветствие новому пользователю
      ws.send(
        JSON.stringify({
          type: "system",
          text:
            names.length === 1
              ? "Добро пожаловать! Вы первый в чате."
              : `Добро пожаловать! В чате уже присутствуют: ${names
                  .filter((n) => n !== msg.name)
                  .join(", ")}`,
        })
      );

      // Сообщаем остальным
      broadcast(
        { type: "system", text: `${msg.name} присоединился к чату.` },
        ws
      );

      // Отправляем список всех участников
      broadcast({
        type: "users",
        users: names,
      });
    }

    // 2. Сообщение в чат
    if (msg.type === "message") {
      const user = users.get(ws);
      if (!user) return;
      broadcast({
        type: "message",
        name: user.name,
        color: user.color,
        text: msg.text,
      });
    }
  });

  ws.on("close", () => {
    const user = users.get(ws);
    if (user) {
      users.delete(ws);
      broadcast({
        type: "system",
        text: `${user.name} покинул чат.`,
      });
      broadcast({
        type: "users",
        users: Array.from(users.values()).map((u) => u.name),
      });
    }
  });
});

const PORT = 3000;
server.listen(PORT, () =>
  console.log(`Сервер запущен на http://localhost:${PORT}`)
);
