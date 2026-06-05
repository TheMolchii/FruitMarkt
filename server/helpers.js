const { FRUITS } = require("./cardData");
const { MARKT_PHASE } = require("./constants");

const getPlayerById = (room, id) => room.client.players.find((p) => p.id === id);

const canHaggle = (player, allPlayers) => {
  const myFruitIds = new Set(player.hand.filter((c) => !c.golden).map((c) => c.fruitId));
  return allPlayers.some((p) => p.id !== player.id && p.hand.some((c) => !c.golden && myFruitIds.has(c.fruitId)));
};

const nextPlayer = (room) => {
  const players = room.client.players;
  const currentIndex = players.findIndex((p) => p.id === room.client.currentPlayer);
  const rotated = players.slice(currentIndex + 1).concat(players.slice(0, currentIndex + 1));

  if (room.server.deck.length > 0) {
    const next = rotated.find((p) => p.connected);
    if (next) room.client.currentPlayer = next.id;
  } else {
    const next = rotated.find((p) => p.connected && canHaggle(p, players));
    if (next) {
      room.client.currentPlayer = next.id;
    } else {
      room.client.currentPlayer = room.client.players.find((p) => p.hand.some((c) => c.fruitId === 1))?.id;
      room.client.marktPhase = MARKT_PHASE.ENDGAME;
    }
  }
};

const shuffle = (deck) => {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

const buildDeck = () => {
  const cards = [];
  let cardId = 1;

  if (process.env.PORT) {
    for (const fruit of FRUITS) {
      for (let copy = 1; copy <= 4; copy++) {
        cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: false });
      }
      if (fruit.hasGolden) {
        cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: true });
      }
    }
  } else if (!process.env.PORT) {
    const testfruit = FRUITS[3];
    //cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });
    //cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });
    cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });
    cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });
    cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: true });
    cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: true });
  }
  //return cards;
  return shuffle(cards);
};

const updateChips = (playerChips, chips, { operator = "+", loser } = {}) => {
  //   updateChips(player, chips);                     // nur hinzufügen
  //   updateChips(player, chips, { operator: "-" });  // nur abziehen
  //   updateChips(winner, chips, { loser: loser });   // transfer winner +, loser -
  const factor = operator === "+" ? 1 : -1;
  for (const [val, count] of Object.entries(chips)) {
    playerChips[val] = (playerChips[val] ?? 0) + count * factor;
    if (loser) loser[val] = (loser[val] ?? 0) - count * factor;
  }
};

const giveCard = (hand, card) => {
  hand.push(card);
};
const removeCardById = (hand, cardId) => {
  const index = hand.findIndex((c) => c.cardId === cardId);
  if (index === -1) return null;
  return hand.splice(index, 1)[0];
};

const removeCardByFruitId = (hand, fruitId, golden = false) => {
  const index = hand.findIndex((c) => c.fruitId === fruitId && c.golden === golden);
  if (index === -1) return null;
  return hand.splice(index, 1)[0];
};

const moveCards = (fromHand, toHand) => {
  toHand.push(...fromHand);
  fromHand.length = 0; // leert das original Array
};

const totalChips = (chips) => {
  return Object.entries(chips).reduce((sum, [val, count]) => sum + Number(val) * count, 0);
};

const resetIDLE = (room) => {
  room.client.marktPhase = "IDLE";
  room.client.cardWinner = null;
  room.client.chipPayer = null;

  room.client.cardBuyer = null;
  room.client.cardSeller = null;

  room.client.highestBidder = null;
  room.client.highestBid = 0;
  room.client.currentCards = [];

  room.client.bananaPlayer = null;
  room.client.bananaChips = {};
  //room.client.haggle = null;
};

const calculatePoints = (player) => {
  let totalPoints = 0;

  const filteredHand = player.hand.filter((card) => card.fruitId !== 1 && card.fruitId !== player.negateBanana);

  const groups = filteredHand.reduce((acc, card) => {
    if (!acc[card.fruitId]) acc[card.fruitId] = { normal: [], golden: null };
    if (card.golden) acc[card.fruitId].golden = card;
    else acc[card.fruitId].normal.push(card);
    return acc;
  }, {});

  // Anzahl der vollen Quartets (4 normale Karten)
  const multiplier = Object.values(groups).filter((g) => g.normal.length === 4).length || 1;

  for (const group of Object.values(groups)) {
    const normalCount = group.normal.length;
    const hasGolden = group.golden !== null;
    const hasNormal = normalCount > 0;

    if (hasNormal) {
      const cardValue = group.normal[0].value;
      const goldenBonus = hasGolden ? 250 : 0;
      totalPoints += (cardValue + goldenBonus) * multiplier;
    } else if (hasGolden) {
      totalPoints += 250;
    }
  }

  return totalPoints;
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const sendMsg = (io, msg, time = 3000, severity = "info") => io.emit("message", { message: msg, severity: severity, life: time });

module.exports = {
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
};
