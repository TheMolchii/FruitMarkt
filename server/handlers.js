const { PHASES, MARKT_PHASE, CHIPS_START } = require("./constants");
const { FRUITS } = require("./cardData");
//const { beginBattle, nextPlayer } = require("./battleHandlers");

// Hilfsfunktion: Spieler über socketId finden
const getPlayer = (room, socketId) => room.players.find((p) => p.socketId === socketId);

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const nextPlayer = (room) => {
  const currentIndex = room.players.findIndex((p) => p.id === room.currentPlayer);

  const nextPlayer = room.players
    .slice(currentIndex + 1)
    .concat(room.players.slice(0, currentIndex + 1))
    .find((p) => p.connected);

  if (nextPlayer) room.currentPlayer = nextPlayer.id;
};

const buildDeck = () => {
  const cards = [];
  let cardId = 1;
  for (const fruit of FRUITS) {
    for (let copy = 1; copy <= 4; copy++) {
      cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, img: fruit.img, value: fruit.value, golden: false });
    }
    if (fruit.hasGolden) {
      cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, img: fruit.img, value: fruit.value, golden: true });
    }
  }
  return shuffle(cards);
};

// Timer starten
const startTimer = (room, nextPhase, io, dauer = 3) => {
  room.auctionEndsAt = Date.now() + dauer * 1000;

  //room.timerTimeout =

  setTimeout(() => {
    if (Date.now() < room.auctionEndsAt) return;
    room.marktPhase = nextPhase;
    io.to(room.id).emit("roomUpdate", room);
  }, dauer * 1000);
};

// Timer zurücksetzen (z.B. bei einer Aktion)
const resetTimer = (roomId) => {
  const room = rooms[roomId];
  clearTimeout(room.timerTimeout);
  room.timerEndsAt = null;
  io.to(roomId).emit("timer:reset");
};

const actionHandlers = {
  START_GAME: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (!player || room.host !== player.id) return;

    // Neues Deck: 4x jede Frucht + 1x golden wenn hasGolden
    room.deck = buildDeck();

    //Chips verteilen
    for (const player of room.players) {
      player.chips = { ...CHIPS_START };
    }

    // Vorbereitungsphase
    room.phase = PHASES.PREPARING;
    room.marktPhase = MARKT_PHASE.IDLE;

    setTimeout(() => {
      room.phase = PHASES.PLAYING;
      //nextPlayer(room); // Zufälliger Startspieler
      room.currentPlayer = room.players[0].id;
      io.to(room.id).emit("roomUpdate", room);
    }, 2000);
  },

  DRAW_CARD: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (room.currentPlayer !== player.id || room.currentCard || room.marktPhase !== MARKT_PHASE.IDLE) return;

    room.currentCard = room.deck.pop();
    room.marktPhase = MARKT_PHASE.DRAW_CARD;

    //roomUpdate vom actionHandler

    setTimeout(() => {
      room.marktPhase = MARKT_PHASE.AUCTION;
      room.auction = 10;
      //room.highestBidder = "";
      startTimer(room, MARKT_PHASE.POSTACTION, io);
      io.to(room.id).emit("roomUpdate", room);
    }, 1000); //TODO auf 3 Sekunden anpassen nach tests
  },

  HAGGLE: (room, socket, payload, io) => {
    room.marktPhase = MARKT_PHASE.DRAW_CARD;
    room.haggle.buyer = getPlayer(room, socket.id);
    room.haggle.seller = payload.targetID;
  },

  BID: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (!room.currentCard || payload.offer === 0 || (room.highestBidder === player.id && room.marktPhase !== MARKT_PHASE.AUCTION)) return;

    room.auction = room.auction + payload.offer;
    room.highestBidder = getPlayer(room, socket.id).id;
    startTimer(room, MARKT_PHASE.POSTACTION, io, 3);
  },


  GIVECARD: (room, socket, payload, io) => {
    const cardWinner = room.players.find((p) => p.id = payload.cardWinner)

    player.hand.push(room.currentCard);
    room.currentCard = {};//Geht das besser? Da steht ein ganzes Objekt drin.

    room.marktPhase = MARKT_PHASE.PAYUP;

  },
};

module.exports = actionHandlers;
