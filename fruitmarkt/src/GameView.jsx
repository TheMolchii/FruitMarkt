import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { CHIPS, MARKT_PHASE } from "./constants";
import { DndContext } from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { Dialog } from "primereact/dialog";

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

const Card = ({ card }) => (
  <div
    style={{
      display: "inline-flex",
      flexDirection: "column",
      alignItems: "center",
      width: 80,
      border: card.golden ? "2px solid gold" : "2px solid #555",
      borderRadius: 8,
      padding: 6,
      margin: 4,
      background: card.golden ? "#fffbe6" : "#1e1e1e",
      color: card.golden ? "#000" : "#fff",
    }}
  >
    <span style={{ fontSize: 11, fontWeight: "bold", marginBottom: 4 }}>{card.name}</span>
    <img src={card.golden ? `/fruits/${card.name}.png` : `/fruits/${card.name}.png`} alt={card.name} style={{ width: 60, height: 60, objectFit: "contain" }} />
    <span style={{ fontSize: 12, marginTop: 4 }}>{card.value}</span>
  </div>
);

const GameView = ({ roomData, socket, sendAction, message, username }) => {
  // ─────────────────────────────────────────
  // STATES
  // ─────────────────────────────────────────
  const [dialogSelPlayerVisible, setDialogSelPlayerV] = useState(false);
  const [dialogSelCardVisible, setDialogSelCardV] = useState(false);
  const [haggleTargetId, setHaggleTargetId] = useState();
  const [statusText, setStatusText] = useState("");
  const [auctionTimer, setAuctionTimer] = useState(Number);
  const [ausgewählt, setAusgewählt] = useState({});

  // ─────────────────────────────────────────
  // REFS
  // ─────────────────────────────────────────
  const toast = useRef(null);

  // ─────────────────────────────────────────
  // BERECHNETE WERTE
  // ─────────────────────────────────────────
  const myPlayer = roomData?.players.find((p) => p.id === username);
  const myFruitIds = new Set(myPlayer.hand.filter((c) => !c.golden).map((c) => c.fruitId));
  const haggelbareSpiegler = roomData.players.filter((p) => p.id !== username).filter((p) => p.hand.some((c) => !c.golden && myFruitIds.has(c.fruitId)));
  const haggleTarget = roomData.players.find((p) => p.id === haggleTargetId);
  const gemeinsameFrüchte = haggleTarget?.hand
    .filter((c) => !c.golden && myFruitIds.has(c.fruitId))
    .filter((card, index, self) => self.findIndex((c) => c.fruitId === card.fruitId) === index); // Duplikate raus

  // ─────────────────────────────────────────
  // EFFECTS
  // ─────────────────────────────────────────
  useEffect(() => {
    if (!roomData.highestBidEndsAt) {
      setAuctionTimer(0);
      return;
    }

    const tick = () => {
      const timeLeft = Math.ceil((roomData.highestBidEndsAt - Date.now()) / 1000);
      setAuctionTimer(Math.max(0, timeLeft));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [roomData.highestBidEndsAt]);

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

  // ─────────────────────────────────────────
  // HANDLER
  // ─────────────────────────────────────────
  const handleDrop = (event) => {
    const wert = Number(event.active.id.replace("chip-", ""));
    setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
  };
  // ─────────────────────────────────────────
  // SICHTBARKEIT
  // ─────────────────────────────────────────
  const isChipBarVisible = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
        return roomData.cardWinner === myPlayer.id;
      case MARKT_PHASE.HAGGLE:
        if (myPlayer.id === roomData.haggle?.buyer.id) {
          return Object.keys(roomData.haggle?.buyer.chips ?? {}).length === 0;
        } else if (myPlayer.id === roomData.haggle?.seller.id) {
          return Object.keys(roomData.haggle?.buyer.chips ?? {}).length > 0;
        }
    }
  };
  const showChipBar = isChipBarVisible();

  // ─────────────────────────────────────────
  // JSX VARIABLEN
  // ─────────────────────────────────────────
  const dialogSelPlayer = (
    <Dialog header="Spieler auswählen" visible={dialogSelPlayerVisible} onHide={() => setDialogSelPlayerV(false)}>
      {haggelbareSpiegler.map((p) => (
        <button
          key={p.id}
          onClick={() => {
            {
              setDialogSelPlayerV(false);
              setHaggleTargetId(p.id);
              setDialogSelCardV(true);
            }
          }}
        >
          {p.id}
        </button>
      ))}
    </Dialog>
  );
  const dialogSelCard = (
    <Dialog header="Karte auswählen" visible={dialogSelCardVisible} onHide={() => setDialogSelCardV(false)}>
      {gemeinsameFrüchte?.map((card) => (
        <button
          key={card.cardId}
          onClick={() => {
            setDialogSelCardV(false);
            sendAction("HAGGLE", { targetId: haggleTargetId, fruitId: card.fruitId });
          }}
        >
          {card.name}
        </button>
      ))}
    </Dialog>
  );

  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {dialogSelPlayer}
      {dialogSelCard}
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
        <Row label="KARTE" value={roomData.currentCards?.fruitId} />
        <Row label="HÖCHSTBIETENDER" value={roomData.highestBidder} />
        <Row label="BETRAG" value={roomData.highestBid} />
        {roomData.currentCards?.map((card) => (
          <Card key="currentCards" card={card}></Card>
        ))}
      </div>
      {roomData.marktPhase === MARKT_PHASE.IDLE && roomData.currentPlayer === myPlayer.id && (
        <div className="chip-bar">
          <button onClick={() => sendAction("DRAW_CARD")}>Karte ziehen</button>
          <button onClick={() => setDialogSelPlayerV(true)}>Handeln</button>
        </div>
      )}
      {roomData.marktPhase === MARKT_PHASE.POSTAUCTION && roomData.currentPlayer === myPlayer.id && (
        <div className="chip-bar">
          <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>An mich</button>
          <button onClick={() => sendAction("GIVECARD", { cardWinner: roomData.highestBidder })}>An käufer</button>
        </div>
      )}
      {roomData.marktPhase === MARKT_PHASE.AUCTION && roomData.currentPlayer !== myPlayer.id && (
        <div className="chip-bar">
          BID
          {CHIPS.map((value) => (
            <button key={value} onClick={() => sendAction("BID", { offer: value })}>
              {value}
            </button>
          ))}
        </div>
      )}
      {roomData.marktPhase === MARKT_PHASE.BANANA_CARD && roomData.bananaPlayer === myPlayer.id && (
        <div className="chip-bar">
          {CHIPS.map((value) => (
            <button key={value} onClick={() => sendAction("BANANA_PAY", { offer: value })}>
              {value}
            </button>
          ))}
          <button
            key="TAKE_BANANA"
            onClick={() => {
              sendAction("BANANA_TAKE");
            }}
          >
            Banane Nehmen
          </button>
        </div>
      )}
      {showChipBar && (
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
            <button
              onClick={() => {
                sendAction("SENDCHIPS", { chips: ausgewählt });
                setAusgewählt({});
              }}
            >
              Senden
            </button>
            <button onClick={() => setAusgewählt({})}>Reset</button>
          </div>
        </DndContext>
      )}
      {roomData.marktPhase === MARKT_PHASE.GOLD_CARD && (
        <button
          onClick={() => {
            sendAction("GOLDCARDSTOP");
          }}
        >
          STOP
        </button>
      )}

      {roomData.marktPhase === MARKT_PHASE.GOLD_POST && myPlayer.id === roomData.goldCardBuyer && (
        <div>
          <button onClick={() => sendAction("GIVEGOLDCARD", { cardWinner: myPlayer.id })}>An mich</button>
          <button onClick={() => sendAction("GIVEGOLDCARD", { cardWinner: roomData.goldCardSeller })}>An käufer</button>
        </div>
      )}

      {roomData.marktPhase === MARKT_PHASE.GOLD_PAYUP && myPlayer.id === roomData.goldCardWinner && (
        <div>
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
              <button onClick={() => sendAction("GOLDCARDPAYUP", { chips: ausgewählt })}>Send</button>
              <button onClick={() => setAusgewählt({})}>Reset</button>
            </div>
          </DndContext>
        </div>
      )}

      {/* HAND */}
      <div className="hand">
        Eigene Hand
        <div className="chip-bar">
          {Object.entries(myPlayer.chips).map(([value, count]) => (
            <Chip key={value} wert={Number(value)} count={count} />
          ))}
        </div>
        <div style={{ display: "flex", flexWrap: "wrap" }}>
          {[...myPlayer.hand]
            .sort((a, b) => a.fruitId - b.fruitId)
            .map((c, index) => (
              <Card key={`${c.cardId}-${index}`} card={c} />
            ))}
        </div>
      </div>
      {/* DEBUG */}
      <details className="debug">
        <summary>🔍 Debug</summary>
        <pre>{JSON.stringify(roomData, null, 2)}</pre>
      </details>
    </div>
  );
};

export default GameView;
