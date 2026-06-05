import HandCard from "./HandCard";

const PlayerHand = ({ sortiertGruppen }) => (
  <div className="hand">
  <span className="hand-label">🃏 {sortiertGruppen.length} Karten</span>
  {sortiertGruppen.map(([fruitId, cards]) => (
    <div key={fruitId} className="hand-row">
      {cards.map((card, index) => (
        <HandCard key={card.cardId} card={card} index={index} />
      ))}
    </div>
  ))}
</div>
);

export default PlayerHand;
