import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { CHIPS } from "./constants";
import { DndContext } from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";

const Chip = ({ wert, count }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: `chip-${wert}` });
  const style = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    width: 60,
    height: 60,
    borderRadius: "50%",
    border: "3px solid black",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "bold",
    cursor: "grab",
    userSelect: "none",
    background: "#7c3aed",
  };
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
        {wert}
      </div>
      <span style={{ position: "absolute", top: -6, right: -6, background: "red", borderRadius: "50%", fontSize: 10, padding: "1px 4px" }}>{count}</span>
    </div>
  );
};

const Einsatzbereich = () => {
  const { setNodeRef, isOver } = useDroppable({ id: "einsatz" });
  return (
    <div ref={setNodeRef} style={{ background: isOver ? "green" : "gray" }}>
      <br />
      Chip hier ablegen
      <br />
      <br />
    </div>
  );
};

const Row = ({ label, value }) => (
  <div className="info-row">
    <span>{label}</span>
    <span>{value}</span>
  </div>
);

const GameView = ({ roomData, socket, sendAction, message, username }) => {
  const toast = useRef(null);
  const myPlayer = roomData?.players.find((p) => p.id === username);
  const [statusText, setStatusText] = useState("");
  const [auctionTimer, setAuctionTimer] = useState(Number);
  const [ausgewählt, setAusgewählt] = useState({});

  const handleDrop = (event) => {
    const wert = Number(event.active.id.replace("chip-", ""));
    setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
  };

  useEffect(() => {
    const STATUS = {
      // [ARENA_PHASES.IDLE]: `⚔️ ${roomData.currentPlayer} ist am Zug ⚔️`,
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
            {player.id === roomData.host && "👑"} {player.id}
          </div>
        ))}
      </div>
      {/* MEINE INFOS */}
      <div className="my-info">
        <Row label="NAME" value={`${myPlayer.id} ${roomData.host === username ? "👑" : ""}`} />
        <Row label="TIMER" value={auctionTimer} />
        <Row label="HAND" value={`${myPlayer?.hand?.length ?? 0} Karten`} />
        <Row label="KARTE" value={roomData.currentCard?.fruitId} />
        <Row label="HÖCHSTBIETENDER" value={roomData.highestBidder} />
        <Row label="BETRAG" value={roomData.highestBid} />
      </div>
      <div className="chip-bar">
        <button onClick={() => sendAction("DRAW_CARD")}>Karte ziehen</button>
        <button onClick={() => sendAction("HAGGLE", { targetId: roomData.players.find((p) => p.id !== username)?.id })}>Handeln</button>
      </div>
      <div className="chip-bar">
        <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>An mich</button>
        <button onClick={() => sendAction("GIVECARD", { cardWinner: roomData.highestBidder })}>An käufer</button>
      </div>
      <div className="chip-bar">
        BID
        {CHIPS.map((value) => (
          <button key={value} onClick={() => sendAction("BID", { offer: value })}>
            {value}
          </button>
        ))}
      </div>
      <DndContext onDragEnd={handleDrop}>
        <div className="chip-bar">
          PAYUP
          {Object.entries(myPlayer.chips).map(([value, count]) => (
            <Chip key={value} wert={Number(value)} count={count} />
          ))}
        </div>
        <Einsatzbereich />
        <p>Gesamt: {Object.entries(ausgewählt).reduce((s, [v, n]) => s + Number(v) * n, 0)}</p>
        <div className="chip-bar">
          <button onClick={() => sendAction("PAYUP", { chips: ausgewählt })}>Senden</button>
          <button onClick={() => setAusgewählt({})}>Reset</button>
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
