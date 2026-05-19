const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const { PHASES } = require("./constants.js");
const actionHandlers = require("./handlers");

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || "*", methods: ["GET", "POST"] } });

const rooms = {};

const emitRoom = (roomId) => io.to(roomId).emit("roomUpdate", rooms[roomId].client);

io.on("connection", (socket) => {
  console.log("Spieler verbunden:", socket.id);

  socket.on("joinRoom", ({ roomId, username }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        client: {
          id: roomId,
          host: username,
          currentPlayer: "",
          phase: PHASES.LOBBY,
          marktPhase: null,
          players: [],
          deckCount: 0,
          currentCards: [],
          highestBid: 0,
          highestBidder: null,
          auctionEndsAt: null,
        },
        server: {
          deck: [],
          timerTimeout: null,
        },
      };
    }

    const { client } = rooms[roomId];

    const nameTaken = client.players.find((p) => p.id === username && p.connected);
    if (nameTaken) {
      socket.emit("message", { message: "Name bereits vergeben!", severity: "info", life: 3000 });
      return;
    }

    const existingPlayer = client.players.find((p) => p.id === username);
    if (existingPlayer) {
      existingPlayer.socketId = socket.id;
      existingPlayer.connected = true;
    } else {
      if (client.phase !== PHASES.LOBBY) {
        socket.emit("message", { message: "Spiel bereits gestartet!", severity: "info", life: 3000 });
        return;
      }
      client.players.push({
        id: username,
        socketId: socket.id,
        connected: true,
        hand: [],
        chips: {},
      });
    }

    emitRoom(roomId);
  });

  socket.on("execute_action", ({ roomId, actionType, payload }) => {
    const room = rooms[roomId];
    if (!room) return; //raum nicht vorhanden

    //console.log(`Action: ${actionType}`, payload);
    const handler = actionHandlers[actionType];
    if (handler) {
      const socketPlayer = room.client.players.find((p) => p.socketId === socket.id);
      handler(room, socketPlayer, payload, io);
      emitRoom(roomId);
    } else {
      console.warn(`Unbekannte Action: ${actionType}`);
    }
  });

  socket.on("disconnect", () => {
    Object.values(rooms).forEach((room) => {
      const { client } = room;
      const player = client.players.find((p) => p.socketId === socket.id);
      if (!player) return;

      player.connected = false;
      console.log(`Player ${player.id} disconnected from room ${client.id}`);

      const connectedPlayers = client.players.filter((p) => p.connected);
      if (connectedPlayers.length === 0) {
        delete rooms[client.id];
        console.log(`Room ${client.id} deleted`);
        return;
      }

      io.to(client.id).emit("message", { message: `${player.id} hat die Verbindung verloren!`, severity: "error", life: 4000 });

      if (client.host === player.id) {
        client.host = connectedPlayers[0].id;
        io.to(client.id).emit("message", { message: `${connectedPlayers[0].id} ist jetzt der Host!`, severity: "info", life: 3000 });
      }

      io.to(client.id).emit("roomUpdate", client);
    });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server läuft auf Port ${PORT}`);
});
