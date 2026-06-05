import { useState, useEffect } from "react";
import { MARKT_PHASE } from "../constants";
import { playSound } from "../playSound";

export const useAuctionTimer = (roomData, volume) => {
  const [auctionTimer, setAuctionTimer] = useState(0);

  useEffect(() => {
    if (!roomData.highestBidEndsAt) {
      setAuctionTimer(0);
      return;
    }

    const tick = () => {
      const timeLeft = Math.round((roomData.highestBidEndsAt - Date.now()) / 1000 / (roomData.marktPhase === MARKT_PHASE.AUCTION ? 2 : 1));
      setAuctionTimer(Math.max(0, timeLeft));
      if (roomData.marktPhase === MARKT_PHASE.AUCTION || roomData.marktPhase === MARKT_PHASE.GOLD_CARD) {
        playSound(`femaleVoice/${timeLeft}.ogg`, volume);
        if (timeLeft === 0) {
          playSound("chop.ogg", volume);
          setTimeout(() => playSound("chop.ogg", volume), 300);
        }
      }
    };

    tick();
    const interval = setInterval(tick, 1000 * (roomData.marktPhase === MARKT_PHASE.AUCTION ? 2 : 1));
    return () => clearInterval(interval);
  }, [roomData.highestBidEndsAt]);

  useEffect(() => {
    if (!roomData.auctionEndsAt) {
      setAuctionTimer(0);
      return;
    }

    const tick = () => {
      const timeLeft = Math.round((roomData.auctionEndsAt - Date.now()) / 1000 / 2);
      setAuctionTimer(Math.max(0, timeLeft));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [roomData.auctionEndsAt]);

  return auctionTimer;
};
