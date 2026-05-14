const { PHASES, MARKT_PHASE, CHIPS_START, CHIPS } = require("./constants");
const { FRUITS } = require("./cardData");
const {
  nextPlayer,
  buildDeck,
  getPlayerById,
  updateChips,
  resetIDLE,
  giveCard,
  removeCardById,
  removeCardByFruitId,
  moveCards,
  totalChips,
  wait,
  calculatePoints,
} = require("./helpers");

const startTimer = (room, nextPhase, io, dauer = 3) => {
  clearTimeout(room.server.timerTimeout);
  room.client.highestBidEndsAt = Date.now() + dauer * 1000;

  room.server.timerTimeout = setTimeout(() => {
    if (Date.now() < room.client.highestBidEndsAt) return;
    room.client.marktPhase = nextPhase;
    roomUpdate(io, room);
  }, dauer * 1000);
};

const roomUpdate = (io, room) => {
  io.to(room.client.id).emit("roomUpdate", room.client);
};

const actionHandlers = {
  START_GAME: (room, socketPlayer, payload, io) => {
    if (room.client.host !== socketPlayer.id) return;

    room.server.deck = buildDeck();
    room.client.deckCount = room.server.deck.length;

    for (const p of room.client.players) {
      p.chips = { ...CHIPS_START };
    }

    room.client.phase = PHASES.PREPARING;
    room.client.marktPhase = MARKT_PHASE.IDLE;

    // room.client.players[0].hand.push(room.server.deck.pop());
    // room.client.players[1].hand.push(room.server.deck.pop());

    const players = room.client.players;
    const chunkSize = Math.ceil(room.server.deck.length / players.length);
    players.forEach((p, i) => {
      p.hand.push(...room.server.deck.slice(i * chunkSize, (i + 1) * chunkSize));
    });
    room.server.deck = [];
    room.client.deckCount = room.server.deck.length;

    //Warte 3 sek bis Spiel losgeht
    setTimeout(() => {
      room.client.phase = PHASES.PLAYING;
      nextPlayer(room);
      roomUpdate(io, room);
    }, 500);
  },

  DRAW_CARD: (room, socketPlayer, payload, io) => {
    if (room.client.currentPlayer !== socketPlayer.id || room.client.currentCards?.length || room.client.marktPhase !== MARKT_PHASE.IDLE) return;

    room.client.currentCards.push(room.server.deck.pop());
    room.client.deckCount = room.server.deck.length;
    room.client.marktPhase = MARKT_PHASE.DRAW_CARD;

    //Show card for 1 sec before Auction
    const currentCard = room.client.currentCards[0];
    (async () => {
      await wait(1000);
      if (currentCard.golden) {
        //Golden Card logik GOLD_CARD
        room.client.marktPhase = MARKT_PHASE.GOLD_CARD;
        room.client.cardBuyer = socketPlayer.id;
        startTimer(room, MARKT_PHASE.GOLD_POST, io, 5);
      } else if (currentCard.fruitId === 1) {
        // Logik für fruitId 1
        room.client.marktPhase = MARKT_PHASE.BANANA_CARD;
        room.client.bananaPlayer = socketPlayer.id;
        room.client.bananaChips = {};
      } else {
        if (currentCard.fruitId === 6) {
          const remaining = room.server.deck.filter((c) => c.fruitId === 6 && !c.golden).length;
          const chipValue = CHIPS[CHIPS.length - 1 - remaining];

          if (chipValue) {
            for (const p of room.client.players) {
              updateChips(p.chips, { [chipValue]: 1 });
            }
          }
          room.client.marktPhase = MARKT_PHASE.PAYTIME;
          roomUpdate(io, room);
          await wait(1000);
        }

        room.client.marktPhase = MARKT_PHASE.AUCTION;
        room.client.highestBid = 0;
        room.client.highestBidder = socketPlayer.id;
        startTimer(room, MARKT_PHASE.POSTAUCTION, io);
      }
      roomUpdate(io, room);
    })();
  },

  HAGGLE: (room, socketPlayer, payload, io) => {
    if (room.client.currentPlayer !== socketPlayer.id || room.client.marktPhase !== MARKT_PHASE.IDLE) return;

    //Check if booth have the same fruitId(!== Golden).
    const buyer = getPlayerById(room, socketPlayer.id);
    const seller = getPlayerById(room, payload.targetId);

    const buyerHas = buyer.hand.some((f) => f.fruitId === payload.fruitId && !f.golden);
    const sellerHas = seller.hand.some((f) => f.fruitId === payload.fruitId && !f.golden);

    if (!buyerHas || !sellerHas) {
      //Message to buyer/socket You dont have booth the same card
      io.to(socketPlayer.socketId).emit("message", { message: "Ziel hat nicht die selbe Karte!", severity: "warn", life: 2000 });
      return;
    }

    //Determine Card Haggleamount: if booth have 2 of the same fruitID then 2 else 1.
    const buyerCount = buyer.hand.filter((c) => c.fruitId === payload.fruitId && !c.golden).length;
    const sellerCount = seller.hand.filter((c) => c.fruitId === payload.fruitId && !c.golden).length;

    const haggleAmount = Math.min(buyerCount, sellerCount);
    //do haggleAmount times
    for (let i = 0; i < haggleAmount; i++) {
      giveCard(room.client.currentCards, removeCardByFruitId(buyer.hand, payload.fruitId));
      giveCard(room.client.currentCards, removeCardByFruitId(seller.hand, payload.fruitId));
    }

    room.client.marktPhase = MARKT_PHASE.HAGGLE;
    room.client.haggle = {
      buyer: { id: buyer.id, chips: {} },
      seller: { id: seller.id, chips: {} },
    };
    room.client.chipPayer = buyer.id;
  },

  BID: (room, socketPlayer, payload, io) => {
    if (!room.client.currentCards?.length || room.client.marktPhase !== MARKT_PHASE.AUCTION) return;

    room.client.highestBid = room.client.highestBid + payload.offer;
    room.client.highestBidder = socketPlayer.id;
    startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
  },

  GIVECARD: (room, socketPlayer, payload, io) => {
    const winner = getPlayerById(room, payload.cardWinner);
    if (!winner) return; //Spieler nicht gefunden

    switch (room.client.marktPhase) {
      case MARKT_PHASE.POSTAUCTION:
        if (room.client.currentPlayer !== socketPlayer.id) return;

        room.client.cardWinner = payload.cardWinner;
        room.client.chipWinner = winner.id === socketPlayer.id ? room.client.highestBidder : socketPlayer.id;
        room.client.marktPhase = MARKT_PHASE.PAYUP;
        break;

      case MARKT_PHASE.GOLD_POST:
        if (room.client.cardBuyer !== socketPlayer.id) return;
        room.client.cardWinner = payload.cardWinner;
        room.client.chipWinner = payload.cardWinner === room.client.cardBuyer ? room.client.cardSeller : room.client.cardBuyer;
        room.client.marktPhase = MARKT_PHASE.GOLD_PAYUP;
        break;

      default:
        //Falsche MarktPhase
        break;
    }
  },

  SENDCHIPS: (room, socketPlayer, payload, io) => {
    const chips = payload.chips ?? {};
    const total = Object.entries(chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
    const hasChips = Object.entries(chips).every(([val, count]) => (socketPlayer.chips[val] ?? 0) >= count);

    // if (socketPlayer.id !== room.client.cardWinner) {
    //   io.to(socketPlayer.socketId).emit("message", { message: "Nicht am Zug!", severity: "info", life: 3000 });
    //   return;
    // }

    if (room.client.marktPhase === MARKT_PHASE.PAYUP && room.client.cardWinner === socketPlayer.id) {
      if (total < room.client.highestBid || !hasChips) {
        room.client.highestBidder = null;
        room.client.highestBid = 10;
        room.client.cardWinner = null;
        room.client.marktPhase = MARKT_PHASE.AUCTION;
        //Sendmessage for 10 seconds to all players with the chips of the player
        io.to(socketPlayer.socketId).emit("message", { message: "Nicht genug Chips!", severity: "warn", life: 2000 });
        startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
        return;
      }

      const chipReceiver = getPlayerById(room, room.client.chipWinner);
      const cardReceiver = getPlayerById(room, room.client.cardWinner);

      updateChips(chipReceiver.chips, chips, { loser: socketPlayer.chips });
      giveCard(cardReceiver.hand, room.client.currentCards[0]);

      resetIDLE(room);
      nextPlayer(room);
    } else if (room.client.marktPhase === MARKT_PHASE.HAGGLE) {
      const isBuyer = room.client.haggle.buyer.id === socketPlayer.id;
      const participant = isBuyer ? room.client.haggle.buyer : room.client.haggle.seller;
      if (participant.id !== socketPlayer.id) return; // Spieler nicht beteiligt
      if (Object.keys(participant.chips).length > 0) {
        io.to(socketPlayer.socketId).emit("message", { message: "Bereits Geboten!", severity: "info", life: 3000 });
        return;
      }

      //Verkäufer darf nur bieten wenn Käufer gebot abgegeben hat
      if (!isBuyer && Object.keys(room.client.haggle.buyer.chips).length === 0) {
        //Message to client: Angebot von Käufer abwarten
        io.to(socketPlayer.socketId).emit("message", { message: "Warte auf Angebot von Käufer!", severity: "info", life: 3000 });
        return;
      }

      //prüfung ob genug chips:
      if (!hasChips) {
        //message not enough chips
        io.to(socketPlayer.socketId).emit("message", { message: "Nicht genug Chips!", severity: "warn", life: 3000 });
        return;
      }
      updateChips(participant.chips, payload.chips, { loser: socketPlayer.chips });

      // Beide haben geboten
      if (Object.keys(room.client.haggle.buyer.chips).length > 0 && Object.keys(room.client.haggle.seller.chips).length > 0) {
        roomUpdate(io, room);
        (async () => {
          //Warte eine Sekunde vor dem Aufdecken
          await wait(1000);
          //Karten und Chips für 1 sek aufdecken
          room.client.marktPhase = MARKT_PHASE.HAGGLEREVEAL;
          roomUpdate(io, room);

          await wait(1000);
          //Decide Winner
          const { buyer, seller } = room.client.haggle;
          const winner = totalChips(buyer.chips) >= totalChips(seller.chips) ? buyer : seller;
          const winnerPlayer = getPlayerById(room, winner.id);

          updateChips(winnerPlayer.chips, room.client.haggle.buyer.chips, { loser: room.client.haggle.buyer.chips });
          updateChips(winnerPlayer.chips, room.client.haggle.seller.chips, { loser: room.client.haggle.seller.chips });

          moveCards(room.client.currentCards, winnerPlayer.hand);

          //clear room.haggle
          resetIDLE(room);
          nextPlayer(room);
          roomUpdate(io, room);
        })();
      }
    } else if (room.client.marktPhase === MARKT_PHASE.GOLD_PAYUP) {
      const cardWinner = getPlayerById(room, room.client.cardWinner);
      const chipWinner = getPlayerById(room, room.client.chipWinner);

      giveCard(cardWinner.hand, room.client.currentCards[0]);

      updateChips(chipWinner.chips, chips, { loser: cardWinner.chips });

      resetIDLE(room);
      nextPlayer(room);
      room.client.marktPhase = MARKT_PHASE.IDLE;
    }
  },

  BANANA_PAY: (room, socketPlayer, payload, io) => {
    //Check Phase
    if (socketPlayer.chips[payload.offer] === 0) {
      io.to(socketPlayer.socketId).emit("message", { message: "Keine Chips ausgewählt!", severity: "warn", life: 2000 });
      return;
    }
    //TODO check if player has this chip
    if (socketPlayer.chips[payload.offer] === 0) {
      io.to(socketPlayer.socketId).emit("message", { message: "Nicht genügend Chips!", severity: "warn", life: 2000 });
      return;
    }
    updateChips(room.client.bananaChips, { [payload.offer]: 1 }, { loser: socketPlayer.chips });

    //Next Bananplayer
    const currentIndex = room.client.players.findIndex((p) => p.id === room.client.bananaPlayer);
    const next = room.client.players
      .slice(currentIndex + 1)
      .concat(room.client.players.slice(0, currentIndex + 1))
      .find((p) => p.connected);
    if (next) room.client.bananaPlayer = next.id;
  },

  BANANA_TAKE: (room, socketPlayer, payload, io) => {
    //Check Phase
    giveCard(socketPlayer.hand, room.client.currentCards[0]);
    updateChips(socketPlayer.chips, room.client.bananaChips, { loser: room.client.bananaChips });

    resetIDLE(room);
  },

  GOLDCARDSTOP: (room, socketPlayer, payload, io) => {
    //Check Phase
    if (room.client.marktPhase !== MARKT_PHASE.GOLD_CARD) return;
    room.client.goldCardStoppedAt = Math.ceil((room.client.highestBidEndsAt - Date.now()) / 1000);
    room.client.cardSeller = socketPlayer.id;

    //Stop Timer
    clearTimeout(room.server.timerTimeout);
    room.server.timerTimeout = null;
    room.client.highestBidEndsAt = null;

    room.client.marktPhase = MARKT_PHASE.GOLD_POST;
  },

  BANANA_NEGATE: (room, socketPlayer, payload, io) => {
    //Check Phase
    if (room.client.marktPhase !== MARKT_PHASE.ENDGAME || room.client.currentPlayer !== socketPlayer.id) return;

    socketPlayer.negateBanana = payload.fruitId;

    for (const player of room.client.players) {
      player.totalPoints = calculatePoints(player);
    }

    room.client.marktPhase = MARKT_PHASE.CALCPOINTS;
  },
};

module.exports = actionHandlers;
