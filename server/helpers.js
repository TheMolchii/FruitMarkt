const getPlayerBySocket = (room, socketId) => room.client.players.find((p) => p.socketId === socketId);

const getPlayerById = (room, id) => room.client.players.find((p) => p.id === id);

const nextPlayer = (room) => {
  const currentIndex = room.client.players.findIndex((p) => p.id === room.client.currentPlayer);

  const next = room.client.players
    .slice(currentIndex + 1)
    .concat(room.client.players.slice(0, currentIndex + 1))
    .find((p) => p.connected);

  if (next) room.client.currentPlayer = next.id;
};

const shuffle = (arr) => {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const buildDeck = () => {
  const cards = [];
  let cardId = 1;
  for (const fruit of FRUITS) {
    for (let copy = 1; copy <= 4; copy++) {
      //cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: false });
    }
    if (fruit.hasGolden) {
      //cards.push({ cardId: cardId++, fruitId: fruit.id, name: fruit.name, value: fruit.value, golden: true });
    }
  }

  //const fruit = FRUITS.find((f) => (f.id = 6));
  const testfruit = FRUITS[4];
  cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: true });
  cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: true });
  cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });
  cards.push({ cardId: cardId++, fruitId: testfruit.id, name: testfruit.name, value: testfruit.value, golden: false });

  return shuffle(cards);
};

module.exports = { nextPlayer, buildDeck, getPlayerById, getPlayerBySocket };
