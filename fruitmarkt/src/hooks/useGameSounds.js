import { useEffect, useRef } from "react";
import { MARKT_PHASE } from "../constants";
import { playSound } from "../playSound";

export const useGameSounds = (marktPhase, volume, myPlayerChips) => {
  const prevChipsRef = useRef(null);

  useEffect(() => {
    switch (marktPhase) {
      case MARKT_PHASE.DRAW_CARD:
        playSound("cardAudio/card-place-2.ogg", volume);
        break;
      case MARKT_PHASE.AUCTION:
        playSound("auction.mp3", volume);
        break;
      case MARKT_PHASE.CALCPOINTS:
        playSound("win.mp3", volume);
        break;
    }
  }, [marktPhase]);

  useEffect(() => {
    if (!prevChipsRef.current) {
      prevChipsRef.current = myPlayerChips;
      return;
    }

    const prevTotal = Object.values(prevChipsRef.current).reduce((s, c) => s + c, 0);
    const currTotal = Object.values(myPlayerChips).reduce((s, c) => s + c, 0);

    if (currTotal !== prevTotal) {
      playSound("cardAudio/chips-handle-6.ogg", volume);
    }

    prevChipsRef.current = myPlayerChips;
  }, [myPlayerChips]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.target.tagName === "BUTTON") {
        playSound("click.ogg", volume);
      }
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [volume]);
};
