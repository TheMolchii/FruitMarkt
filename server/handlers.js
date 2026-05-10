const { PHASES, MARKT_PHASE, CHIPS_START } = require("./constants");
const { FRUITS } = require("./cardData");

const getPlayer = (room, socketId) => room.client.players.find((p) => p.socketId === socketId);

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const nextPlayer = (room) => {
  const currentIndex = room.client.players.findIndex((p) => p.id === room.client.currentPlayer);

  const next = room.client.players
    .slice(currentIndex + 1)
    .concat(room.client.players.slice(0, currentIndex + 1))
    .find((p) => p.connected);

  if (next) room.client.currentPlayer = next.id;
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

const startTimer = (room, nextPhase, io, dauer = 3) => {
  clearTimeout(room.server.timerTimeout);
  room.client.highestBidEndsAt = Date.now() + dauer * 1000;

  room.server.timerTimeout = setTimeout(() => {
    if (Date.now() < room.client.highestBidEndsAt) return;
    room.client.marktPhase = nextPhase;
    io.to(room.client.id).emit("roomUpdate", room.client);
  }, dauer * 1000);
};

const actionHandlers = {
  START_GAME: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (!player || room.client.host !== player.id) return;

    room.server.deck = buildDeck();
    room.client.deckCount = room.server.deck.length;

    for (const p of room.client.players) {
      p.chips = { ...CHIPS_START };
    }

    room.client.phase = PHASES.PREPARING;
    room.client.marktPhase = MARKT_PHASE.IDLE;

    setTimeout(() => {
      room.client.phase = PHASES.PLAYING;
      room.client.currentPlayer = room.client.players[0].id;
      io.to(room.client.id).emit("roomUpdate", room.client);
    }, 500);
  },

  DRAW_CARD: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (room.client.currentPlayer !== player.id || room.client.currentCard || room.client.marktPhase !== MARKT_PHASE.IDLE) return;

    room.client.currentCard = room.server.deck.pop();
    room.client.deckCount = room.server.deck.length;
    room.client.marktPhase = MARKT_PHASE.DRAW_CARD;

    setTimeout(() => {
      room.client.marktPhase = MARKT_PHASE.AUCTION;
      room.client.highestBid = 10;
      startTimer(room, MARKT_PHASE.POSTAUCTION, io);
      io.to(room.client.id).emit("roomUpdate", room.client);
    }, 1000);
  },

  HAGGLE: (room, socket, payload, io) => {
    room.client.marktPhase = MARKT_PHASE.HAGGLE;
    room.client.haggle = {
      buyer: getPlayer(room, socket.id).id,
      seller: payload.targetId,
    };
  },

  BID: (room, socket, payload, io) => {
    if (!room.client.currentCard || room.client.marktPhase !== MARKT_PHASE.AUCTION) return;

    const player = getPlayer(room, socket.id);

    room.client.highestBid = room.client.highestBid + payload.offer;
    room.client.highestBidder = player.id;
    startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
  },

  GIVECARD: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (room.client.marktPhase !== MARKT_PHASE.POSTAUCTION || room.client.currentPlayer !== player.id) return;

    const winner = room.client.players.find((p) => p.id === payload.cardWinner);
    if (!winner) return;

    room.client.cardWinner = winner.id;
    room.client.marktPhase = MARKT_PHASE.PAYUP;
  },

  PAYUP: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (room.client.marktPhase !== MARKT_PHASE.PAYUP || room.client.cardWinner !== player.id) return;

    const chips = payload.chips ?? {};
    const total = Object.entries(chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
    const hasChips = Object.entries(chips).every(([val, count]) => (player.chips[val] ?? 0) >= count);

    if (total < room.client.highestBid || !hasChips) {
      room.client.highestBidder = null;
      room.client.highestBid = 10;
      room.client.cardWinner = null;
      room.client.marktPhase = MARKT_PHASE.AUCTION;
      //Sendmessage for 10 seconds to all players with the chips of the player
      startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
      return;
    }

    for (const [val, count] of Object.entries(chips)) {
      if (val === "0") continue; // 0er Chips überspringen
      player.chips[val] -= count;
    }

    player.hand.push(room.client.currentCard);
    room.client.currentCard = null;
    room.client.cardWinner = null;
    room.client.highestBidder = null;
    room.client.highestBid = 0;

    nextPlayer(room);
    room.client.marktPhase = MARKT_PHASE.IDLE;
  },
};

module.exports = actionHandlers;
