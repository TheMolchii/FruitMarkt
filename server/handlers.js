const { PHASES } = require("./constants");
//const { beginBattle, nextPlayer } = require("./battleHandlers");

// Hilfsfunktion: Spieler über socketId finden
const getPlayer = (room, socketId) => room.players.find((p) => p.socketId === socketId);

const actionHandlers = {
  START_GAME: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (!player || room.host !== player.id) return;

    // Neues Deck

    // Vorbereitungsphase
    room.phase = PHASES.PREPARING;
    io.to(room.id).emit("roomUpdate", room);

    setTimeout(() => {
      room.phase = PHASES.PLAYING;
      //nextPlayer(room); // Zufälliger Startspieler
      room.currentPlayer = room.players[0].id;
      io.to(room.id).emit("roomUpdate", room);
    }, 2000);
  },
};

module.exports = actionHandlers;
