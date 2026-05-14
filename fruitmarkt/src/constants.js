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
};

export const CHIP_FARBEN = {
  0: "#64748b",
  10: "#3b82f6",
  20: "#8b5cf6",
  50: "#f59e0b",
  100: "#ef4444",
  200: "#10b981",
  500: "#f97316",
};

export const CHIPS = [0, 10, 20, 50, 100, 200, 500];
