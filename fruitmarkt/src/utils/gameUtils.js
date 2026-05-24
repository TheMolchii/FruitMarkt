import { MARKT_PHASE } from "../constants";

export const isEinsatzbereichVisible = (roomData, myPlayerId) => {
  switch (roomData.marktPhase) {
    case MARKT_PHASE.PAYUP:
      return roomData.cardWinner === myPlayerId;
    case MARKT_PHASE.HAGGLE:
      if (myPlayerId === roomData?.cardBuyer) {
        return Object.keys(roomData?.cardBuyerChips ?? {}).length === 0;
      } else if (myPlayerId === roomData?.cardSeller) {
        return Object.keys(roomData?.cardBuyerChips ?? {}).length > 0;
      }
      break;
    case MARKT_PHASE.AUCTION:
      return false;
    case MARKT_PHASE.GOLD_PAYUP:
      return myPlayerId === roomData.cardWinner;
  }
};

export const isTimerVisible = (marktPhase) => {
  switch (marktPhase) {
    case MARKT_PHASE.PAYUP:
    case MARKT_PHASE.AUCTION:
    case MARKT_PHASE.POSTAUCTION:
    case MARKT_PHASE.GOLD_CARD:
    case MARKT_PHASE.GOLD_POST:
    case MARKT_PHASE.GOLD_PAYUP:
      return true;
    default:
      return false;
  }
};

export const getHighestBidder = (roomData) => {
  switch (roomData.marktPhase) {
    case MARKT_PHASE.PAYUP:
    case MARKT_PHASE.AUCTION:
    case MARKT_PHASE.POSTAUCTION:
      return roomData.highestBidder;
    case MARKT_PHASE.GOLD_CARD:
    case MARKT_PHASE.GOLD_POST:
    case MARKT_PHASE.GOLD_PAYUP:
      return roomData.cardSeller;
    default:
      return "";
  }
};

export const getBidValue = (roomData) => {
  switch (roomData.marktPhase) {
    case MARKT_PHASE.PAYUP:
    case MARKT_PHASE.AUCTION:
    case MARKT_PHASE.POSTAUCTION:
      return roomData.highestBid;
    case MARKT_PHASE.GOLD_CARD:
    case MARKT_PHASE.GOLD_POST:
    case MARKT_PHASE.GOLD_PAYUP:
      return roomData.goldCardStoppedAt;
    default:
      return "";
  }
};
