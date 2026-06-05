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
  sendMsg,
} = require("./helpers");

const startTimer = (room, nextPhase, io, dauer = 3) => {
  clearTimeout(room.server.timerTimeout);

  const offset = dauer * (room.client.marktPhase === MARKT_PHASE.AUCTION ? 2 : 1) * 1000 + 200;
  room.client.highestBidEndsAt = Date.now() + offset;

  room.server.timerTimeout = setTimeout(() => {
    if (Date.now() < room.client.highestBidEndsAt) return;
    room.client.marktPhase = nextPhase;
    roomUpdate(io, room);
  }, offset);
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

    //room.client.players[0].hand.push(room.server.deck.pop());
    //room.client.players[1].hand.push(room.server.deck.pop());

    // const players = room.client.players;
    // const chunkSize = Math.ceil(room.server.deck.length / players.length);
    // players.forEach((p, i) => {
    //   p.hand.push(...room.server.deck.slice(i * chunkSize, (i + 1) * chunkSize));
    // });
    // room.server.deck = [];
    // room.client.deckCount = room.server.deck.length;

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
    const currentCard = room.client.currentCards[0];
    room.client.deckCount = room.server.deck.length;
    room.client.marktPhase = MARKT_PHASE.DRAW_CARD;
    room.client.highestBidEndsAt = Date.now() + 2000;

    //Show card for 3 sec before Auction
    (async () => {
      await wait(2000);
      if (currentCard.golden) {
        //Golden Card logik GOLD_CARD
        room.client.marktPhase = MARKT_PHASE.GOLD_CARD;
        room.client.cardBuyer = socketPlayer.id;
        startTimer(room, MARKT_PHASE.GOLD_POST, io, process.env.PORT ? 10 : 10);
      } else if (currentCard.fruitId === 1) {
        // Logik für fruitId 1
        room.client.marktPhase = MARKT_PHASE.BANANA_CARD;
        room.client.bananaPlayer = socketPlayer.id;
        room.client.bananaChips = {};
      } else {
        if (currentCard.fruitId === 7) {
          const remaining = room.server.deck.filter((c) => c.fruitId === 6 && !c.golden).length;
          const chipValue = CHIPS[CHIPS.length - 1 - remaining];

          if (chipValue) {
            for (const p of room.client.players) {
              updateChips(p.chips, { [chipValue]: 1 });
            }
          }
          room.client.marktPhase = MARKT_PHASE.PAYTIME;
          io.to(room.client.id).emit("CHIPUPDATE", { chipSender: "An alle", chips: { [chipValue]: 1 } });
          roomUpdate(io, room);
          await wait(1000);
        }

        room.client.marktPhase = MARKT_PHASE.AUCTION;
        room.client.highestBid = 0;
        //startTimer(room, MARKT_PHASE.POSTAUCTION, io);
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

    // room.client.haggle = {
    //   buyer: { id: buyer.id, chips: {} },
    //   seller: { id: seller.id, chips: {} },
    // };
    room.client.cardBuyer = buyer.id;
    room.client.cardBuyerChips = {};

    room.client.cardSeller = seller.id;
    room.client.cardSellerChips = {};
    //room.client.chipPayer = buyer.id;
    room.client.marktPhase = MARKT_PHASE.HAGGLE;
  },

  BID: (room, socketPlayer, payload, io) => {
    if (room.client.marktPhase !== MARKT_PHASE.AUCTION || room.client.highestBid >= payload.offer || room.client.highestBidder === socketPlayer.id) return;

    room.client.highestBid = room.client.highestBid + 10;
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
        room.client.highestBid = 0;
        room.client.cardWinner = null;
        room.client.marktPhase = MARKT_PHASE.AUCTION;
        //Sendmessage for 10 seconds to all players with the chips of the player
        //sendMsg(io.to(socketPlayer.socketId), "Nicht genug Chips!");
        //startTimer(room, MARKT_PHASE.POSTAUCTION, io, 3);
        //sendMsg(io.to(room.client.id), `${socketPlayer.id} hat nicht genug Chips. Folgende Chips sind in seiner Hand: `, 5000);
        io.to(room.client.id).emit("CHIPUPDATE", { chipSender: socketPlayer.id, chips: socketPlayer.chips });
        return sendMsg(io.to(socketPlayer.socketId), "Nicht genug Chips!");
      }

      const chipReceiver = getPlayerById(room, room.client.chipWinner);
      const cardReceiver = getPlayerById(room, room.client.cardWinner);

      updateChips(chipReceiver.chips, chips, { loser: socketPlayer.chips });
      io.to(room.client.id).emit("CHIPUPDATE", { chipSender: socketPlayer.id, chips: chips, chipReceiver: chipReceiver.id });
      giveCard(cardReceiver.hand, room.client.currentCards[0]);

      resetIDLE(room);
      nextPlayer(room);
    } else if (room.client.marktPhase === MARKT_PHASE.HAGGLE) {
      if (socketPlayer.id !== room.client.cardBuyer && socketPlayer.id !== room.client.cardSeller) return; // Spieler nicht beteiligt

      const isBuyer = room.client.cardBuyer === socketPlayer.id;
      const targetChips = isBuyer ? room.client.cardBuyerChips : room.client.cardSellerChips;

      // Nicht genug Chips
      if (!hasChips) return sendMsg(io.to(socketPlayer.socketId), "Nicht genug Chips!");
      // Bereits geboten
      if (Object.keys(targetChips).length > 0) return sendMsg(io.to(socketPlayer.socketId), "Bereits geboten!");
      // Seller muss auf Buyer warten
      if (!isBuyer && Object.keys(room.client.cardBuyerChips).length === 0) return sendMsg(io, "Warte auf Angebot des Käufers!");

      updateChips(targetChips, payload.chips, { loser: socketPlayer.chips });

      if (targetChips === room.client.cardBuyerChips) return;

      // Beide haben geboten
      if (Object.keys(room.client.cardBuyerChips).length > 0 && Object.keys(room.client.cardSellerChips).length >= 0) {
        roomUpdate(io, room);
        (async () => {
          //Warte eine Sekunde vor dem Aufdecken
          await wait(1000);
          //Karten und Chips für 2 sek aufdecken
          const winner = totalChips(room.client.cardBuyerChips) >= totalChips(room.client.cardSellerChips) ? room.client.cardBuyer : room.client.cardSeller;
          const loser = winner === room.client.cardBuyer ? room.client.cardSeller : room.client.cardBuyer;
          room.client.haggleWinner = room.client.currentCards[0].fruitId === 1 ? loser : winner;

          const cardWinner = getPlayerById(room, winner);
          const cardLoser = getPlayerById(room, loser);
          const buyer = getPlayerById(room, room.client.cardBuyer);
          const seller = getPlayerById(room, room.client.cardSeller);

          io.to(buyer.socketId).emit("CHIPUPDATE", { chipSender: seller.id, chips: room.client.cardSellerChips, chipReceiver: buyer.id });
          io.to(seller.socketId).emit("CHIPUPDATE", { chipSender: buyer.id, chips: room.client.cardBuyerChips, chipReceiver: seller.id });
          updateChips(buyer.chips, room.client.cardSellerChips, { loser: room.client.cardSellerChips });
          updateChips(seller.chips, room.client.cardBuyerChips, { loser: room.client.cardBuyerChips });
          room.client.marktPhase = MARKT_PHASE.HAGGLEREVEAL;
          roomUpdate(io, room);

          await wait(2000);
          //Decide Winner

          if (room.client.currentCards[0].fruitId === 1) {
            moveCards(room.client.currentCards, cardLoser.hand);
          } else {
            moveCards(room.client.currentCards, cardWinner.hand);
          }

          //clear room.haggle
          resetIDLE(room);
          nextPlayer(room);
          roomUpdate(io, room);
        })();
      }
    } else if (room.client.marktPhase === MARKT_PHASE.GOLD_PAYUP) {
      const count = Object.values(chips).reduce((sum, val) => sum + val, 0);
      if (room.client?.goldCardStoppedAt !== count) {
        io.to(room.client.id).emit("CHIPUPDATE", { chipSender: socketPlayer.id, chips: socketPlayer.chips });
        io.to(socketPlayer.socketId).emit("message", { message: "Nicht genügend Chips!", severity: "warn", life: 2000 });

        (async () => {
          room.client.marktPhase = MARKT_PHASE.GOLD_CARD;
          room.client.cardBuyer = socketPlayer.id;
          await wait(2000);
          startTimer(room, MARKT_PHASE.GOLD_POST, io, 10);
          roomUpdate(io, room);
        })();
        return;
      }
      const cardWinner = getPlayerById(room, room.client.cardWinner);
      const chipWinner = getPlayerById(room, room.client.chipWinner);

      giveCard(cardWinner.hand, room.client.currentCards[0]);

      updateChips(chipWinner.chips, chips, { loser: cardWinner.chips });

      io.to(chipWinner.socketId).emit("CHIPUPDATE", { chipSender: cardWinner.id, chips: chips, chipReceiver: chipWinner.id });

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
    if (room.client.marktPhase !== MARKT_PHASE.BANANA_CARD) return;

    giveCard(socketPlayer.hand, room.client.currentCards[0]);
    updateChips(socketPlayer.chips, room.client.bananaChips, { loser: room.client.bananaChips });

    resetIDLE(room);
  },

  GOLDCARDSTOP: (room, socketPlayer, payload, io) => {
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

  TEST: (room, socketPlayer, payload, io) => {
    sendMsg(io.to(room.client.id), "Test Message!");
  },
};

module.exports = actionHandlers;
