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
      cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: false });
    }
    if (fruit.hasGolden) {
      cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: true });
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

    //Starthand zum testen
    // room.client.players[0].hand.push(room.server.deck[0]);
    // room.client.players[0].hand.push(room.server.deck[1]);
    // room.client.players[0].hand.push(room.server.deck[2]);
    // room.client.players[0].hand.push(room.server.deck[2]);

    // room.client.players[1].hand.push(room.server.deck[0]);
    // room.client.players[1].hand.push(room.server.deck[1]);
    // room.client.players[1].hand.push(room.server.deck[1]);
    // room.client.players[1].hand.push(room.server.deck[1]);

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

    if (room.client.currentCard.golden) {
      //Golden Card logik
    } else {
      switch (room.client.currentCard.fruitId) {
        case 1:
          // Logik für fruitId 1
          break;
        case 6:
          // Logik für fruitId 6
          break;
        default:
          setTimeout(() => {
            room.client.marktPhase = MARKT_PHASE.AUCTION;
            room.client.highestBid = 0;
            startTimer(room, MARKT_PHASE.POSTAUCTION, io);
            io.to(room.client.id).emit("roomUpdate", room.client);
          }, 1000);
          break;
      }
    }
  },

  HAGGLE: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (room.client.currentPlayer !== player.id || room.client.marktPhase !== MARKT_PHASE.IDLE) return;

    //Check if booth have the same fruitId(!== Golden).
    const buyer = room.client.players.find((p) => p.socketId === socket.id);
    const seller = room.client.players.find((p) => p.id === payload.targetId);

    const buyerHas = buyer.hand.some((f) => f.fruitId === payload.fruitId && !f.golden);
    const sellerHas = seller.hand.some((f) => f.fruitId === payload.fruitId && !f.golden);

    if (!buyerHas || !sellerHas) {
      //Message to buyer/socket You dont have booth the same card
      return;
    }

    //Determine Card Haggleamount: if booth have 2 of the same fruitID then 2 else 1.
    const buyerCount = buyer.hand.filter((c) => c.fruitId === payload.fruitId && !c.golden).length;
    const sellerCount = seller.hand.filter((c) => c.fruitId === payload.fruitId && !c.golden).length;

    const haggleAmount = Math.min(buyerCount, sellerCount);

    room.client.marktPhase = MARKT_PHASE.HAGGLE;
    room.client.haggle = {
      buyer: { id: buyer.id, chips: {} },
      seller: { id: seller.id, chips: {} },
      haggleCard: { fruitId: payload.fruitId, amount: haggleAmount },
    };
    room.client.chipPayer = buyer.id;
  },

  BID: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    if (!room.client.currentCard || room.client.marktPhase !== MARKT_PHASE.AUCTION) return;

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
    room.client.chipWinner = winner.socketId === socket.id ? room.client.highestBidder : player.id;
    room.client.chipPayer = winner.socketId === socket.id ? player.id : room.client.highestBidder;
    room.client.marktPhase = MARKT_PHASE.PAYUP;
  },

  SENDCHIPS: (room, socket, payload, io) => {
    const player = getPlayer(room, socket.id);
    const chips = payload.chips ?? {};
    const total = Object.entries(chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
    const hasChips = Object.entries(chips).every(([val, count]) => (player.chips[val] ?? 0) >= count);

    if (player.id !== room.client.chipPayer) {
      //Message to socket: Its not your turn to Pay
      socket.emit("message", { message: "Nicht am Zug!", severity: "info", life: 3000 });
      return;
    }

    if (room.client.marktPhase === MARKT_PHASE.PAYUP && room.client.cardWinner === player.id) {
      if (total < room.client.highestBid || !hasChips) {
        room.client.highestBidder = null;
        room.client.highestBid = 10;
        room.client.cardWinner = null;
        room.client.marktPhase = MARKT_PHASE.AUCTION;
        //Sendmessage for 10 seconds to all players with the chips of the player
        socket.emit("message", { message: "Nicht genug Chips!", severity: "warn", life: 2000 });
        startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
        return;
      }
      const chipReceiver = room.client.players.find((p) => p.id === room.client.chipWinner);
      for (const [val, count] of Object.entries(chips)) {
        if (val === "0") continue; // 0er Chips überspringen
        player.chips[val] -= count;
        chipReceiver.chips[val] += count;
      }

      const cardReceiver = room.client.players.find((p) => p.id === room.client.cardWinner);
      cardReceiver.hand.push(room.client.currentCard);
      room.client.currentCard = null;
      room.client.cardWinner = null;
      room.client.highestBidder = null;
      room.client.highestBid = 0;

      nextPlayer(room);
      room.client.marktPhase = MARKT_PHASE.IDLE;
    } else if (room.client.marktPhase === MARKT_PHASE.HAGGLE) {
      const isBuyer = room.client.haggle.buyer.id === player.id;
      const participant = isBuyer ? room.client.haggle.buyer : room.client.haggle.seller;
      if (participant.id !== player.id) return; // Spieler nicht beteiligt
      if (Object.keys(participant.chips).length > 0) {
        // message to client: Bereits geboten.
        socket.emit("message", { message: "Bereits Geboten!", severity: "info", life: 3000 });
        return;
      }

      //Verkäufer darf nur bieten wenn Käufer gebot abgegeben hat
      if (!isBuyer && Object.keys(room.client.haggle.buyer.chips).length === 0) {
        //Message to client: Angebot von Käufer abwarten
        socket.emit("message", { message: "Warte auf Angebot von Käufer!", severity: "info", life: 3000 });
        return;
      }

      //prüfung ob genug chips:
      if (!hasChips) {
        //message not enough chips
        socket.emit("message", { message: "Nicht genug Chips!", severity: "warn", life: 3000 });
        return;
      }
      participant.chips = payload.chips;
      room.client.chipPayer = room.client.haggle.seller.id;
      if (Object.keys(room.client.haggle.buyer.chips).length > 0 && Object.keys(room.client.haggle.seller.chips).length > 0) {
        // beide haben geboten
        setTimeout(() => {
          room.client.marktPhase = MARKT_PHASE.HAGGLEREVEAL;
          io.to(room.client.id).emit("roomUpdate", room.client);
          setTimeout(() => {
            //Decide Winner
            const buyertotal = Object.entries(room.client.haggle.buyer.chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
            const sellertotal = Object.entries(room.client.haggle.seller.chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
            const winner = buyertotal >= sellertotal ? room.client.haggle.buyer : room.client.haggle.seller;
            const loser = buyertotal < sellertotal ? room.client.haggle.buyer : room.client.haggle.seller;
            const winnerPlayer = room.client.players.find((p) => p.id === winner.id);
            const loserPlayer = room.client.players.find((p) => p.id === loser.id);
            const { fruitId, amount } = room.client.haggle.haggleCard;

            //Remove chips
            //TODO Check if found
            for (const [val, count] of Object.entries(winner.chips)) {
              winnerPlayer.chips[val] -= count;
              loserPlayer.chips[val] += count;
            }

            // Karten vom Verlierer nehmen
            const lostCards = [];

            for (let i = 0; i < amount; i++) {
              const cardIndex = loserPlayer.hand.findIndex((c) => c.fruitId === fruitId && !c.golden);
              if (cardIndex !== -1) {
                lostCards.push(...loserPlayer.hand.splice(cardIndex, 1));
              }
            }
            //give cards
            winnerPlayer.hand.push(...lostCards);

            //clear room.haggle
            room.client.haggle = {};
            nextPlayer(room);
            room.client.marktPhase = MARKT_PHASE.IDLE;
            io.to(room.client.id).emit("roomUpdate", room.client);
          }, 1000);
        }, 1000);
      }
    }

    //Remove Chips
  },
};

module.exports = actionHandlers;
