import CurrentCard from "./CurrentCard";

const DeckArea = ({ roomData, showTimer, highestBidder, auctionTimer, bidAmount }) => (
  <div className="deck-area">
    <div className="deck-card">
      <img src="/back_card.png" alt="Deck" />
      <span className="deck-card-count">{roomData.deckCount}</span>
    </div>
    <div style={{ display: "flex", justifyContent: "center" }}>
      {roomData.currentCards?.map((card, index) => (
        <div key={card.cardId} style={{ marginLeft: index === 0 ? 0 : -70 }}>
          <CurrentCard key={card.cardId} card={card} />
        </div>
      ))}
    </div>
    {showTimer && (
      <div className="auction-timer">
        <span className="auction-timer-bidder">{highestBidder}</span>
        <span className="auction-timer-value" style={{ visibility: auctionTimer > 0 ? "visible" : "hidden" }}>
          {auctionTimer}
        </span>
        <span className="auction-timer-bidder">{bidAmount}🪙</span>
      </div>
    )}
  </div>
);

export default DeckArea;
