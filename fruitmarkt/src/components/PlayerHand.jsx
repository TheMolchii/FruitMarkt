import HandCard from "./HandCard";

const PlayerHand = ({ sortiertGruppen }) => (
  <div className="hand">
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
