import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { CHIPS } from "./constants";
import { DndContext } from '@dnd-kit/core';
import { useDraggable, useDroppable } from '@dnd-kit/core';

const Chip = ({ wert }) => {
 const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: `chip-${wert}` });
  const style = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    width: 60,
    height: 60,
    borderRadius: '50%',
    border: '3px solid black',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    cursor: 'grab',
    userSelect: 'none',
    background: '#7c3aed',
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {wert}
    </div>
  );
};

const Einsatzbereich = () => {
  const { setNodeRef, isOver } = useDroppable({ id: 'einsatz' });
  return (
    <div ref={setNodeRef} style={{ background: isOver ? 'green' : 'gray' }}>
      <br/>
      Chip hier ablegen
      <br/>
      <br/>
    </div>
  );
};

const GameView = ({ roomData, socket, sendAction, message, username }) => {
  const toast = useRef(null);
  const myPlayer = roomData?.players.find((p) => p.id === username);
  const [statusText, setStatusText] = useState("");
  const [auctionTimer,setAuctionTimer] = useState(Number);
  const [ausgewählt, setAusgewählt] = useState([]); 

  const handleDrop = (event) => {
    const wert = event.active.id.replace('chip-', '');
    setAusgewählt(prev => [...prev, Number(wert)]);
  };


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

  useEffect(() => {
    if (!roomData.auctionEndsAt) {
      setAuctionTimer(0);
      return;
    }

    const tick = () => {
      const timeLeft = Math.ceil((roomData.auctionEndsAt - Date.now()) / 1000);
      setAuctionTimer(Math.max(0, timeLeft));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [roomData.auctionEndsAt]);

  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {/* Status Banner */}
      <div className="status-banner">
        Raumphase:{roomData.phase} - {roomData.marktPhase}
      </div>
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
        <table className="my-info-table">
          <tbody>
            <tr><td>Name</td><td>{roomData.host === username && "👑"} {username}</td></tr>
            <tr><td>Timer</td><td>{auctionTimer}</td></tr>
            <tr><td>Hand</td><td>{myPlayer?.hand?.length ?? 0} Karten</td></tr>
            <tr><td>Karte</td><td>{roomData.currentCard?.fruitId}</td></tr>
            <tr><td>Höchstbietender</td><td>{roomData.highestBidder}</td></tr>
          </tbody>
        </table>
      </div>
      <div className="chip-bar">
        <button onClick={() => sendAction("DRAW_CARD")}>Karte ziehen</button>
        <button onClick={() => sendAction("HAGGLE", { targetId: roomData.players.find((p) => p.id !== username)?.id })}>Handeln</button>
      </div>
      <div className="chip-bar">
        <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>An mich</button>
        <button onClick={() => sendAction("GIVECARD", { cardWinner: roomData.highestBidder })}>An käufer</button>
      </div>
      <div className="chip-bar"> Current
        {CHIPS.map((value) => (
          <button key={value} onClick={() => sendAction("BID", { offer: value })}>
            {value}
          </button>
        ))}
      </div>

    <DndContext onDragEnd={handleDrop}>
      <div className="chip-bar">
        <Chip wert={10} />
        <Chip wert={20} />
        <Chip wert={50} />
      </div>  
      <Einsatzbereich />
      <p>Gesamt: {ausgewählt.reduce((s, v) => s + v, 0)}</p>
      <div className="chip-bar">
        <button onClick={() => sendAction("BID")}>Senden</button>
        <button onClick={() => setAusgewählt([])}>Reset</button>
      </div>
    </DndContext>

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
