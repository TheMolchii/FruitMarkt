const HandCard = ({ card, index }) => (
  <div
    className={`hand-card ${card.golden ? "hand-card--golden" : ""}`}
    style={{ marginLeft: index === 0 ? 0 : -20 }}
  >
    <span className="hand-card-corner top-left">{card.value}</span>
    <img src={`/fruits/${card.name}.png`} alt={card.name} />
    <span className="hand-card-corner bottom-right">{card.value}</span>
  </div>
);

export default HandCard;
