import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { CHIPS, MARKT_PHASE, CHIP_FARBEN } from "./constants";
import { DndContext } from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { Dialog } from "primereact/dialog";
import { motion, AnimatePresence } from "framer-motion";

const Chip = ({ wert, count, disabled }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `chip-${wert}`,
    disabled: disabled || count === 0,
  });

  const style = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    "--chip-color": CHIP_FARBEN[wert] ?? "gray",
    zIndex: transform ? 999 : "auto",
  };

  return (
    <div ref={setNodeRef} style={style} className={`chip ${count === 0 ? "empty" : ""} ${disabled ? "disabled" : ""}`} {...listeners} {...attributes}>
      <span>{wert}</span>
      <span className="chip-count">{count}</span>
    </div>
  );
};

const Einsatzbereich = ({ ausgewählt, gesamt, anzahl, benötigteAnzahl, benötigterBetrag }) => {
  const { setNodeRef, isOver } = useDroppable({ id: "einsatz" });

  return (
    <div ref={setNodeRef} className={`einsatzbereich ${isOver ? "over" : ""}`}>
      {/* Oben: Benötigt */}
      <div className="einsatzbereich-info" style={{ marginBottom: 8 }}>
        <span>{benötigteAnzahl === 0 ? "" : "Benötigt:" + benötigteAnzahl}</span>
        <span style={{ color: benötigterBetrag > 0 ? "var(--danger)" : "var(--text-muted)" }}>Benötigt: {benötigterBetrag} 💰</span>
      </div>

      {anzahl === 0 ? (
        <p className="einsatzbereich-placeholder">Chips hier ablegen</p>
      ) : (
        <div className="einsatzbereich-chips">
          {Object.entries(ausgewählt)
            .filter(([, n]) => n > 0)
            .map(([val, n]) => (
              <div key={val} className="chip" style={{ "--chip-color": CHIP_FARBEN[Number(val)] ?? "gray", cursor: "default" }}>
                <span>{val}</span>
                <span className="chip-count">{n}</span>
              </div>
            ))}
        </div>
      )}

      {/* Unten: Ausgewählt */}
      <div className="einsatzbereich-info" style={{ marginTop: "auto" }}>
        <span>Anzahl: {anzahl}</span>
        <span style={{ color: gesamt >= benötigterBetrag ? "var(--success)" : "var(--danger)" }}>Gesamt: {gesamt} 💰</span>
      </div>
    </div>
  );
};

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

  const verfügbareChips = Object.fromEntries(Object.entries(myPlayer.chips).map(([val, count]) => [val, count - (ausgewählt[val] ?? 0)]));
  const ausgewähltGesamt = Object.entries(ausgewählt).reduce((s, [v, n]) => s + Number(v) * n, 0);
  const ausgewähltAnzahl = Object.values(ausgewählt).reduce((s, n) => s + n, 0);
  const benötigterBetrag = (() => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
        return roomData.highestBid;
      default:
        return 0;
    }
  })();
  const benötigteAnzahl = (() => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.GOLD_POST:
        return roomData.goldCardStoppedAt;
      default:
        return 0;
    }
  })();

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
    const currentCardName = roomData.currentCards?.[0]?.name ?? "";
    const currentPlayer = roomData.currentPlayer ?? "";
    const highestBidder = roomData.highestBidder ?? "";
    const highestBid = roomData.highestBid ?? 0;

    const STATUS = {
      IDLE: `⚔️ ${currentPlayer} ist am Zug`,
      DRAW_CARD: `🃏 ${currentCardName} wurde gezogen`,
      GOLD_CARD: `✨ Goldene Karte ${currentCardName} wurde gezogen!`,
      GOLD_POST: `⏳ Goldene Karte wird verarbeitet...`,
      GOLD_PAYUP: `💰 Zahlung für goldene Karte`,
      BANANA_CARD: `🍌 Bananenkarte! Chips werden verteilt...`,
      AUCTION: `🔨 Auktion läuft! Höchstgebot: ${highestBid} von ${highestBidder}`,
      POSTAUCTION: `⏳ Auktion endet gleich...`,
      PAYUP: `💸 ${roomData.cardWinner} muss zahlen!`,
      HAGGLE: `🤝 Handel läuft...`,
      HAGGLEREVEAL: `👀 Karten werden aufgedeckt...`,
      PAYTIME: `💰 Chips werden verteilt...`,
    };

    setStatusText(STATUS[roomData.marktPhase] ?? "...");
  }, [roomData.marktPhase, roomData.currentCards, roomData.highestBid, roomData.highestBidder, roomData.cardWinner, roomData.currentPlayer]);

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
      <div key={roomData.marktPhase} className="status-banner">
        {statusText}
      </div>
      {/* GEGNER GRID */}
      <div className="opponent-grid-wrapper">
        <div className="opponent-grid">
          {roomData.players.map((player) => {
            const isMe = player.id === username;
            return (
              <div key={player.id} className={`opponent-card ${player.id === roomData.currentPlayer ? "current" : ""} ${player.connected ? "" : "offline"}`}>
                <span className="opponent-card-name">
                  {isMe && "› "}
                  {player.username ?? player.id}
                  {isMe && " ‹"}
                </span>
                <div className="opponent-card-info">
                  <span> {player.hand?.length ?? 0} 🃏</span>
                  <span>|</span>
                  <span>💰 {Object.values(player.chips).reduce((s, c) => s + c, 0)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DECK */}
      <div className="deck-area">
        <div className="deck-card">
          <img src="/back_card.png" alt="Deck" />
          <span className="deck-card-count">{roomData.deckCount}</span>
        </div>
        <CurrentCard card={roomData.currentCards?.[0]} />
        {auctionTimer > 0 && (
          <div className="auction-timer">
            <span className="auction-timer-bidder">{roomData.highestBidder}</span>
            <span className="auction-timer-value">{auctionTimer}</span>
            <span className="auction-timer-bidder">{roomData.highestBid} 💰</span>
          </div>
        )}
      </div>

      {/* ACTION BAR */}
      <div className="action-bar">
        <button onClick={() => sendAction("DRAW_CARD")} disabled={roomData.marktPhase !== MARKT_PHASE.IDLE || roomData.currentPlayer !== myPlayer.id}>
          Karte ziehen
        </button>
        <button onClick={() => setDialogSelPlayerV(true)} disabled={roomData.marktPhase !== MARKT_PHASE.IDLE || roomData.currentPlayer !== myPlayer.id}>
          Handeln
        </button>
      </div>

      {/* DECIDE CARDWINNER */}
      {roomData.marktPhase === MARKT_PHASE.POSTAUCTION && roomData.currentPlayer === myPlayer.id && (
        <div className="action-bar">
          <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>An mich</button>
          <button onClick={() => sendAction("GIVECARD", { cardWinner: roomData.highestBidder })}>An Käufer</button>
        </div>
      )}

      {/* BID CHIPS */}
      {roomData.marktPhase === MARKT_PHASE.AUCTION && roomData.currentPlayer !== myPlayer.id && (
        <div className="bid-chip-bar">
          {CHIPS.filter((value) => value !== 0).map((value) => (
            <button key={value} className="btn-round" onClick={() => sendAction("BID", { offer: value })}>
              {value}
            </button>
          ))}
        </div>
      )}

      {/* BANANA BID */}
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

      <DndContext onDragEnd={handleDrop}>
        {/* Einsatzbereich - nur wenn showChipBar */}
        {showChipBar && (
          <>
            <div className="action-bar">
              <button
                onClick={() => {
                  sendAction("SENDCHIPS", { chips: ausgewählt });
                  setAusgewählt({});
                }}
                disabled={ausgewähltAnzahl === 0}
              >
                Senden
              </button>
              <button onClick={() => setAusgewählt({})} disabled={ausgewähltAnzahl === 0}>
                Reset
              </button>
            </div>
            <Einsatzbereich ausgewählt={ausgewählt} gesamt={ausgewähltGesamt} anzahl={ausgewähltAnzahl} benötigteAnzahl={benötigteAnzahl} benötigterBetrag={benötigterBetrag} />
          </>
        )}
        {/* Verfügbare Chips - immer sichtbar */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
          {Object.entries(verfügbareChips).map(([value, count]) => (
            <Chip key={value} wert={Number(value)} count={count} disabled={!showChipBar} />
          ))}
        </div>
      </DndContext>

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

      {/* HAND BACKUP */}
      {1 === 2 && (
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
      )}
      {/* DEBUG */}
      <details className="debug">
        <summary>🔍 Debug</summary>
        <pre>{JSON.stringify(roomData, null, 2)}</pre>
      </details>
    </div>
  );
};

export default GameView;
