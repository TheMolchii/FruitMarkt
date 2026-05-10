const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "http://localhost:5173", methods: ["GET", "POST"] } });

const rooms = {};
const { PHASES } = require("./constants.js");
const actionHandlers = require("./handlers");

io.on("connection", (socket) => {
  console.log("Spieler verbunden:", socket.id);

  socket.on("joinRoom", ({ roomId, username }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        id: roomId,
        host: username,
        currentPlayer: "",
        phase: PHASES.LOBBY,
        players: [],
        deck: [],
      };
    }

    const nameTaken = rooms[roomId].players.find((p) => p.username === username && p.connected);
    if (nameTaken) {
      socket.emit("message", { message: "Name bereits vergeben!", severity: "info", life: 3000 });

      return;
    }

    const existingPlayer = rooms[roomId].players.find((p) => p.username === username);
    if (existingPlayer) {
      existingPlayer.socketId = socket.id;
      existingPlayer.connected = true;
    } else {
      if (rooms[roomId].phase !== PHASES.LOBBY) {
        socket.emit("message", { message: "Spiel bereits gestartet!", severity: "info", life: 3000 });
        return;
      }
      rooms[roomId].players.push({
        id: username,
        socketId: socket.id,
        username,
        connected: true,
        hand: [],
        chips: {},
      });
    }

    io.to(roomId).emit("roomUpdate", rooms[roomId]);
  });

  socket.on("execute_action", ({ roomId, actionType, payload }) => {
    const room = rooms[roomId];
    if (!room) return;

    console.log(`Action: ${actionType}`, payload);
    const handler = actionHandlers[actionType];
    if (handler) {
      handler(room, socket, payload, io);
      io.to(roomId).emit("roomUpdate", room);
    } else {
      console.warn(`Unbekannte Action: ${actionType}`);
    }
  });

  socket.on("disconnect", () => {
    Object.values(rooms).forEach((room) => {
      const player = room.players.find((p) => p.socketId === socket.id);
      if (!player) return;

      // Spieler als disconnected markieren
      player.connected = false;
      console.log(`Player ${player.username} disconnected from room ${room.id}`);

      // Prüfen ob Raum leer ist
      const connectedPlayers = room.players.filter((p) => p.connected);
      if (connectedPlayers.length === 0) {
        delete rooms[room.id];
        console.log(`Room ${room.id} deleted`);
        return;
      }

      // Nachricht an alle
      io.to(room.id).emit("message", { message: `${player.username} hat die Verbindung verloren!`, severity: "error", life: 4000 });

      // Host neu setzen falls Host disconnected
      if (room.host === player.id) {
        room.host = connectedPlayers[0].id;
        io.to(room.id).emit("message", { message: `${connectedPlayers[0].username} ist jetzt der Host!`, severity: "info", life: 3000 });
      }

      io.to(room.id).emit("roomUpdate", room);
    });
  });
});

server.listen(3001, () => {
  console.log("Server läuft auf http://localhost:3001");
});
