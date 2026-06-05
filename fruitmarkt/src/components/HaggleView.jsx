import { motion } from "framer-motion";
import { CHIP_FARBEN, MARKT_PHASE } from "../constants";

const ChipBlind = ({ chips, isReveal }) => {
  const allChips = Object.entries(chips).flatMap(([val, count]) => Array(count).fill(Number(val)));

  return (
    <div className="haggle-chips">
      {allChips.map((val, i) => (
        <motion.div
          key={`${i}-${isReveal}`}
          className="chip"
          style={{
            "--chip-color": isReveal ? (CHIP_FARBEN[val] ?? "gray") : "var(--surface-2)",
            cursor: "default",
            border: "3px solid var(--border)",
          }}
          initial={{ rotateX: -90 }}
          animate={{ rotateX: 0 }}
          transition={{ duration: 0.5, delay: i * 0.1 }}
        >
          <span>{isReveal ? val : "?"}</span>
        </motion.div>
      ))}
      {allChips.length === 0 && <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Keine Chips</span>}
    </div>
  );
};

const HaggleView = ({ roomData, myPlayer }) => {
  const isReveal = roomData.marktPhase === MARKT_PHASE.HAGGLEREVEAL && (myPlayer.id === roomData.cardBuyer || myPlayer.id === roomData.cardSeller);

  return (
    <div className="haggle-view">
      <div className="haggle-participant">
        <span className="haggle-participant-name">🛒 {roomData.cardBuyer}</span>
        <ChipBlind chips={roomData.cardBuyerChips} isReveal={isReveal} />
      </div>
      <div className="haggle-participant">
        <span className="haggle-participant-name">🏪 {roomData.cardSeller}</span>
        <ChipBlind chips={roomData.cardSellerChips} isReveal={isReveal} />
      </div>
    </div>
  );
};

export default HaggleView;
