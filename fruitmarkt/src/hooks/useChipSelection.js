import { useState } from "react";
import { MARKT_PHASE } from "../constants";
import { playSound } from "../playSound";

export const useChipSelection = (roomData, myPlayerChips, sendAction, volume) => {
  const [ausgewählt, setAusgewählt] = useState({});

  const ausgewähltGesamt = Object.entries(ausgewählt).reduce((s, [v, n]) => s + Number(v) * n, 0);
  const ausgewähltAnzahl = Object.values(ausgewählt).reduce((s, n) => s + n, 0);
  const verfügbareChips = Object.fromEntries(Object.entries(myPlayerChips).map(([val, count]) => [val, count - (ausgewählt[val] ?? 0)]));

  const kannExaktZahlen = (chips, betrag) => {
    const kannZahlen = (rest, verbleibend) => {
      if (rest === 0) return true;
      if (rest < 0) return false;
      for (const [val, count] of Object.entries(verbleibend)) {
        if (count <= 0) continue;
        const wert = parseInt(val);
        if (wert > rest) continue;
        if (kannZahlen(rest - wert, { ...verbleibend, [val]: count - 1 })) return true;
      }
      return false;
    };
    return kannZahlen(betrag, chips);
  };

  const handleDrop = (event) => {
    const wert = Number(event.active.id.replace("chip-", ""));

    switch (roomData.marktPhase) {
      case MARKT_PHASE.AUCTION:
        sendAction("BID", { offer: wert });
        break;
      case MARKT_PHASE.BANANA_CARD:
        sendAction("BANANA_PAY", { offer: wert });
        break;
      default:
        if (roomData.marktPhase === MARKT_PHASE.PAYUP) {
          const restBetrag = roomData.highestBid - ausgewähltGesamt;
          const kannExakt = kannExaktZahlen(verfügbareChips, restBetrag);

          if (kannExakt) {
            // Exakte Zahlung möglich — kein Überzahlen erlauben
            if (ausgewähltGesamt + wert > roomData.highestBid) return;
          } else {
            // Keine exakte Zahlung möglich — nur einen Überzahlungs-Chip erlauben
            const hatSchonÜberzahlt = ausgewähltGesamt > roomData.highestBid;
            if (hatSchonÜberzahlt) return;
          }
        }
        if (roomData.marktPhase === MARKT_PHASE.GOLD_PAYUP && ausgewähltAnzahl + 1 > roomData.goldCardStoppedAt) return;
        setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
        break;
    }
    playSound("cardAudio/chips-handle-1.ogg", volume);
  };

  return { ausgewählt, setAusgewählt, handleDrop, ausgewähltGesamt, ausgewähltAnzahl, verfügbareChips };
};
