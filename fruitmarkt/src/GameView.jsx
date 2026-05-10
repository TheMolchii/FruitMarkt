import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";

const GameView = ({ roomData, socket, sendAction, message, username }) => {
  const toast = useRef(null);
  const [statusText, setStatusText] = useState("");

  useEffect(() => {
    const STATUS = {
      // [ARENA_PHASES.IDLE]: `⚔️ ${roomData.currentPlayer} ist am Zug ⚔️`,
      // [ARENA_PHASES.WAITINGFORCARD]: `🃏 Warte auf Karten von ${attacker?.id} und ${defender?.id} 🃏`,
      // [ARENA_PHASES.BEGINBATTLE]: `⚔️ ${attacker?.id} greift ${defender?.id} an! ⚔️`,
      // [ARENA_PHASES.REVEALCARDS]: `🃏 Karten werden aufgedeckt... 🃏`,
      // [ARENA_PHASES.ROLLDICE]: `🎲 Würfeln... 🎲`,
      // [ARENA_PHASES.SHOWABILITY]: `✨ Fähigkeiten werden aktiviert... ✨`,
      // [ARENA_PHASES.SHOWADVANTAGE]: `🌟 Elementarvorteile werden berechnet... 🌟`,
      // [ARENA_PHASES.CALCULATERESULT]: `⚡ Kampfergebnis wird berechnet... ⚡`,
      // [ARENA_PHASES.REDUCEHP]: `💥 Schaden wird verrechnet... 💥`,
      // [ARENA_PHASES.REMOVECARD]: `🗑️ Karte wird entfernt... 🗑️`,
      // [ARENA_PHASES.DRAWCARDS]: `🃏 Karte werden gezogen... 🃏`,
      // [ARENA_PHASES.BATTLERESULT]: `🏆 ${winner} gewinnt den Kampf! 🏆`,
    };

    setStatusText(STATUS[roomData.phase] ?? "...Spiel lädt...");
  }, [roomData.phase]);

  useEffect(() => {
    if (message && toast.current) {
      toast.current.show({
        severity: message.severity || "info",
        detail: message.message,
        life: message.life || 3000,
      });
    }
  }, [message]);

  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {/* Status Banner */}
      <div className="status-banner">{statusText}</div>
      {/* GEGNER GRID */}
      <div className="opponent-grid">
        {roomData.players.map((player) => (
          <div key={player.id} className="opponent-card">
            {player.id === roomData.host && "👑"} {player.username}
          </div>
        ))}
      </div>

      {/* MEINE INFOS */}
      <div className="my-info">
        {roomData.host === username && "👑"} {username}
      </div>

      {/* HAND */}
      <div className="hand">Eigene Hand</div>

      {/* DEBUG */}
      <details className="debug" open>
        <summary>🔍 Debug</summary>
        <pre>{JSON.stringify(roomData, null, 2)}</pre>
      </details>
    </div>
  );
};

export default GameView;
