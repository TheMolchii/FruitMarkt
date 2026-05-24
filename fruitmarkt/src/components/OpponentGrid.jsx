import { MARKT_PHASE } from "../constants";

const OpponentGrid = ({ roomData, myPlayerId }) => (
  <div className="opponent-grid-wrapper">
    <div className="opponent-grid">
      {roomData.players.map((player) => (
        <div key={player.id} className={`opponent-card ${player.id === roomData.currentPlayer ? "current" : ""} ${player.connected ? "" : "offline"}`}>
          {roomData.marktPhase === MARKT_PHASE.CALCPOINTS && <span className="opponent-card-points">{player?.totalPoints} Pkt</span>}
          <span className="opponent-card-name">
            {player.id === myPlayerId && "› "}
            {player.id}
            {player.id === myPlayerId && " ‹"}
          </span>
          <div className="opponent-fruit-row">
            {Object.values(
              player.hand.reduce((acc, c) => {
                if (!acc[c.fruitId]) acc[c.fruitId] = { name: c.name, value: c.value, count: 0, golden: false };
                if (c.golden) acc[c.fruitId].golden = true;
                else acc[c.fruitId].count++;
                return acc;
              }, {}),
            ).map((c) => (
              <div key={c.name} className={`opponent-fruit-chip ${c.golden ? "opponent-fruit-chip--golden" : ""}`}>
                <img src={`/fruits/${c.name}.png`} alt={c.name} />
                <span>{c.value}</span>
                {c.count > 0 && <span className="opponent-fruit-count">×{c.count}</span>}
              </div>
            ))}
          </div>
          <div className="opponent-card-info">
            <span> {player.hand?.length ?? 0} 🃏</span>
            <span>|</span>
            <span>🪙 {Object.values(player.chips).reduce((s, c) => s + c, 0)}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default OpponentGrid;
