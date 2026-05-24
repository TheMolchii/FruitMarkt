import { motion } from "framer-motion";

const CurrentCard = ({ card }) => {
  if (!card)
    return (
      <div className="current-card" style={{ border: "1px dashed var(--border)", opacity: 0.4 }}>
        <span style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>Keine Karte</span>
      </div>
    );

  return (
    <motion.div
      key={card.cardId}
      className={`current-card${card.golden ? " current-card--golden" : ""}`}
      initial={{ rotateY: 90 }}
      animate={{ rotateY: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      style={{ transformPerspective: 600 }}
    >
      <span className="current-card-name">{card.name}</span>
      <span className="current-card-corner top-left">{card.value}</span>
      <span className="current-card-corner top-right">{card.value}</span>
      <img src={`/fruits/${card.name}.png`} alt={card.name} />
      <span className="current-card-corner bottom-left">{card.value}</span>
      <span className="current-card-corner bottom-right">{card.value}</span>
    </motion.div>
  );
};

export default CurrentCard;
