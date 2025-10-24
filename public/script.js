const ws = new WebSocket(`ws://${location.host}`);

let name, color;
while (!name) name = prompt("Введите имя:");
color = prompt("Выберите цвет (например, red или #00ff00):") || "black";

ws.addEventListener("open", () => {
  ws.send(JSON.stringify({ type: "intro", name, color }));
});

const messagesDiv = document.getElementById("messages");
const usersDiv = document.getElementById("users");
const input = document.getElementById("msg");
const sendBtn = document.getElementById("send");

function addMessage(html) {
  messagesDiv.insertAdjacentHTML("beforeend", `<div>${html}</div>`);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

ws.addEventListener("message", (event) => {
  const msg = JSON.parse(event.data);

  if (msg.type === "system") {
    addMessage(`<div class="msg system">${msg.text}</div>`);
  }

  if (msg.type === "message") {
    addMessage(
      `<div class="msg" style="color:${msg.color}"><b>${msg.name}:</b> ${msg.text}</div>`
    );
  }

  if (msg.type === "users") {
    usersDiv.textContent = "Пользователи: " + msg.users.join(", ");
  }
});

sendBtn.onclick = sendMessage;
input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function sendMessage() {
  const text = input.value.trim();
  if (!text) return;
  ws.send(JSON.stringify({ type: "message", text }));
  input.value = "";
}
