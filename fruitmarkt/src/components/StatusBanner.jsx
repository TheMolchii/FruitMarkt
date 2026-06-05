import { MARKT_PHASE } from "../constants";

const StatusBanner = ({ roomData, auctionTimer, winner }) => {
  const currentCardName = roomData.currentCards?.[0]?.name ?? "";
  const currentPlayer = roomData.currentPlayer ?? "";
  const highestBidder = roomData.highestBidder ?? "";
  const highestBid = roomData.highestBid ?? 0;

  const getStatus = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.IDLE:
        return { title: `⚔️ ${currentPlayer} ist am Zug`, subtitle: "" };

      case MARKT_PHASE.DRAW_CARD:
        return { title: `🃏 ${currentCardName} wurde gezogen`, subtitle: auctionTimer > 0 ? `Auktion startet in ${auctionTimer}` : "Auktion startet gleich..." };

      case MARKT_PHASE.GOLD_CARD:
        return { title: `✨ Goldene ${currentCardName} gezogen!`, subtitle: auctionTimer > 0 ? `Noch ${auctionTimer} zum Stoppen` : "" };

      case MARKT_PHASE.GOLD_POST:
        return { title: `⏳ ${currentPlayer} entscheidet wer die Karte für ${roomData.goldCardStoppedAt} Chips bekommt`, subtitle: "" };

      case MARKT_PHASE.GOLD_PAYUP:
        return { title: `🪙 Zahlung für goldene Karte`, subtitle: `Es sollen ${roomData.goldCardStoppedAt} Chips an ${roomData.chipWinner} gezahlt werden` };

      case MARKT_PHASE.BANANA_CARD:
        return { title: `🍌 Bananenkarte!`, subtitle: `${roomData.bananaPlayer} – Bieten oder Nehmen?` };

      case MARKT_PHASE.AUCTION:
        return { title: `🔨 Auktion läuft!`, subtitle: highestBidder ? `Höchstbietender: ${roomData.highestBidder} mit ${roomData.highestBid}` : "Noch kein Gebot" };

      case MARKT_PHASE.POSTAUCTION:
        return { title: `⏳ ${currentPlayer} entscheidet wer die Karte bekommt`, subtitle: highestBidder ? `` : "" };

      case MARKT_PHASE.PAYUP:
        return { title: `${roomData.cardWinner} muss ${highestBid}🪙 zahlen!`, subtitle: "" };

      case MARKT_PHASE.HAGGLE:
        return { title: `🤝 Handel läuft...`, subtitle: `${roomData.cardBuyer} kauft ${roomData.currentCards[0].name} von ${roomData.cardSeller}` };

      case MARKT_PHASE.HAGGLEREVEAL:
        return { title: `👀 Angebote aufgedeckt!`, subtitle: `${roomData.haggleWinner} hat ${roomData.currentCards[0].name} gewonnen` };

      case MARKT_PHASE.PAYTIME:
        return { title: `🪙 Chips werden verteilt...`, subtitle: "" };

      case MARKT_PHASE.ENDGAME:
        return { title: `🍌 Banane wird ausselektiert`, subtitle: `${currentPlayer} wählt eine Frucht` };

      case MARKT_PHASE.CALCPOINTS:
        return { title: `🏆 Gewinner: ${winner?.id ?? ""}`, subtitle: `${winner?.totalPoints ?? 0} Punkte` };

      default:
        return { title: "...", subtitle: "" };
    }
  };

  const { title, subtitle } = getStatus();

  return (
    <div className="status-banner">
      <span className="status-title">{title}</span>
      {subtitle && <span className="status-subtitle">{subtitle}</span>}
    </div>
  );
};

export default StatusBanner;
