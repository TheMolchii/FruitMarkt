// ⚠️ SYNC mit server/constants.js
export const PHASES = {
  LOGIN: "LOGIN",
  LOBBY: "LOBBY",
  PREPARING: "PREPARING",
  PLAYING: "PLAYING",
  GAME_OVER: "GAME_OVER",
};

export const MARKT_PHASE = {
  IDLE: "IDLE",
  DRAW_CARD: "DRAW_CARD",
  GOLD_CARD: "GOLD_CARD",
  GOLD_POST: "GOLD_POST",
  GOLD_PAYUP: "GOLD_PAYUP",
  BANANA_CARD: "BANANA_CARD",
  AUCTION: "AUCTION",
  POSTAUCTION: "POSTAUCTION",
  PAYUP: "PAYUP",
  HAGGLE: "HAGGLE",
  HAGGLEREVEAL: "HAGGLEREVEAL",
  PAYTIME: "PAYTIME",
  ENDGAME: "ENDGAME",
  CALCPOINTS: "CALCPOINTS",
};

export const CHIP_FARBEN = {
  0: "var(--chip-0)",
  10: "var(--chip-10)",
  20: "var(--chip-20)",
  50: "var(--chip-50)",
  100: "var(--chip-100)",
  200: "var(--chip-200)",
  500: "var(--chip-500)",
};

export const CHIPS = [0, 10, 20, 50, 100, 200, 500];
