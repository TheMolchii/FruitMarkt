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

  const topLeft = benötigteAnzahl > 0 ? `Benötigt: ${benötigteAnzahl}` : null;
  const topRight = benötigterBetrag > 0 ? `${benötigterBetrag} 💰` : null;
  const bottomLeft = benötigteAnzahl > 0 ? `Anzahl: ${anzahl}` : null;
  const bottomRight = benötigterBetrag > 0 ? `Gesamt: ${gesamt} 💰` : null;

  return (
    <div ref={setNodeRef} className={`einsatzbereich ${isOver ? "over" : ""}`}>
      <div className="einsatzbereich-info" style={{ marginBottom: 8 }}>
        <span className={`einsatzbereich-label ${topLeft ? "danger" : ""}`}>{topLeft}</span>
        <span className={`einsatzbereich-label ${topRight ? "danger" : ""}`}>{topRight}</span>
      </div>

      {anzahl === 0 ? (
        <p className="einsatzbereich-placeholder">Chips hier ablegen</p>
      ) : (
        <div className="einsatzbereich-chips">
          {Object.entries(ausgewählt ?? {})
            .filter(([, n]) => n > 0)
            .map(([val, n]) => (
              <div key={val} className="chip" style={{ "--chip-color": CHIP_FARBEN[Number(val)] ?? "gray", cursor: "default" }}>
                <span>{val}</span>
                <span className="chip-count">{n}</span>
              </div>
            ))}
        </div>
      )}

      <div className="einsatzbereich-info" style={{ marginTop: "auto" }}>
        <span className={`einsatzbereich-label ${bottomLeft ? (anzahl >= benötigteAnzahl ? "success" : "danger") : ""}`}>{bottomLeft}</span>
        <span className={`einsatzbereich-label ${bottomRight ? (gesamt >= benötigterBetrag ? "success" : "danger") : ""}`}>{bottomRight}</span>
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

const HandCard = ({ card, index }) => (
  <div
    className={`hand-card ${card.golden ? "hand-card--golden" : ""}`}
    style={{ marginLeft: index === 0 ? 0 : -20 }} // übereinanderlegen
  >
    <span className="hand-card-corner top-left">{card.value}</span>
    <img src={`/fruits/${card.name}.png`} alt={card.name} />
    <span className="hand-card-corner bottom-right">{card.value}</span>
  </div>
);

const HaggleView = ({ haggle, marktPhase, CHIP_FARBEN }) => {
  const isReveal = marktPhase === MARKT_PHASE.HAGGLEREVEAL;

  const ChipBlind = ({ chips }) => {
    const allChips = Object.entries(chips).flatMap(([val, count]) => Array(count).fill(Number(val)));

    return (
      <div className="haggle-chips">
        {allChips.map((val, i) => (
          <motion.div
            key={`${i}-${isReveal}`}
            className="chip"
            style={{
              "--chip-color": isReveal ? (CHIP_FARBEN[val] ?? "gray") : "var(--surface-2)",
              cursor: "default",
              border: "3px solid var(--border)",
            }}
            initial={{ rotateX: -90 }}
            animate={{ rotateX: 0 }}
            transition={{ duration: 0.5, delay: i * 0.1 }}
          >
            <span>{isReveal ? val : "?"}</span>
          </motion.div>
        ))}
        {allChips.length === 0 && <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Keine Chips</span>}
      </div>
    );
  };

  return (
    <div className="haggle-view">
      <div className="haggle-participant">
        <span className="haggle-participant-name">🛒 {haggle.buyer.id}</span>
        <ChipBlind chips={haggle.buyer.chips} />
      </div>
      <div className="haggle-participant">
        <span className="haggle-participant-name">🏪 {haggle.seller.id}</span>
        <ChipBlind chips={haggle.seller.chips} />
      </div>
    </div>
  );
};

const GameView = ({ roomData, socket, sendAction, message, username }) => {
  // ─────────────────────────────────────────
  // STATES
  // ─────────────────────────────────────────
  const [dialogSelPlayerVisible, setDialogSelPlayerV] = useState(false);
  const [dialogSelCardVisible, setDialogSelCardV] = useState(false);
  const [dialogBananaVisible, setDialogBananaV] = useState(false);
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

  const bananaNegierFrüchte = myPlayer.hand.filter((c) => !c.golden && c.fruitId !== 1).filter((card, index, self) => self.findIndex((c) => c.fruitId === card.fruitId) === index);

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
  const winner = roomData.players.reduce((best, player) => (player.totalPoints > best.totalPoints ? player : best));
  const benötigteAnzahl = (() => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.GOLD_POST:
      case MARKT_PHASE.GOLD_PAYUP:
        return roomData.goldCardStoppedAt;
      default:
        return 0;
    }
  })();

  const gruppiertHand = myPlayer.hand.reduce((groups, card) => {
    const key = card.fruitId;
    if (!groups[key]) groups[key] = [];
    // Goldene Karte vorne
    if (card.golden) groups[key].unshift(card);
    else groups[key].push(card);
    return groups;
  }, {});

  // Nach fruitId sortiert
  const sortiertGruppen = Object.entries(gruppiertHand).sort(([a], [b]) => Number(a) - Number(b));

  const giveCardVisible =
    (roomData.marktPhase === MARKT_PHASE.POSTAUCTION && roomData.currentPlayer === myPlayer.id) ||
    (roomData.marktPhase === MARKT_PHASE.GOLD_POST && myPlayer.id === roomData.cardBuyer);

  const giveCardReceiver = roomData.marktPhase === MARKT_PHASE.POSTAUCTION ? roomData.highestBidder : roomData.cardSeller;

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
      ENDGAME: "Banane wird ausselektiert",
      CALCPOINTS: "Punkte wurden Berechnet Gewinner ist ",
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
    //if (!event.over) return;

    const wert = Number(event.active.id.replace("chip-", ""));

    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
        setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
        break;
      case MARKT_PHASE.BANANA_CARD:
        sendAction("BANANA_PAY", { offer: wert });
        break;
      default:
        setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
        break;
    }
  };
  // ─────────────────────────────────────────
  // SICHTBARKEIT
  // ─────────────────────────────────────────
  const isEinatzbereichVisible = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
        return roomData.cardWinner === myPlayer.id;
      case MARKT_PHASE.HAGGLE:
        if (myPlayer.id === roomData.haggle?.buyer.id) {
          return Object.keys(roomData.haggle?.buyer.chips ?? {}).length === 0;
        } else if (myPlayer.id === roomData.haggle?.seller.id) {
          return Object.keys(roomData.haggle?.buyer.chips ?? {}).length > 0;
        }
      case MARKT_PHASE.GOLD_PAYUP:
        return myPlayer.id === roomData.cardWinner;
    }
  };
  const showEinsatzbereich = isEinatzbereichVisible();
  const isBananaPhase = roomData.marktPhase === MARKT_PHASE.BANANA_CARD && roomData.bananaPlayer === myPlayer.id;
  const chipBarActive = isBananaPhase || isEinatzbereichVisible();

  const isTimerVisible = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
      case MARKT_PHASE.AUCTION:
      case MARKT_PHASE.POSTAUCTION:
      case MARKT_PHASE.GOLD_CARD:
      case MARKT_PHASE.GOLD_POST:
      case MARKT_PHASE.GOLD_PAYUP:
        return true;
        break;
      default:
        return false;
    }
  };
  const getHighesBidder = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
      case MARKT_PHASE.AUCTION:
      case MARKT_PHASE.POSTAUCTION:
        return roomData.highestBidder;

      case MARKT_PHASE.GOLD_CARD:
      case MARKT_PHASE.GOLD_POST:
      case MARKT_PHASE.GOLD_PAYUP:
        return roomData.cardSeller;

      default:
        return "";
    }
  };
  const getBidValue = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
      case MARKT_PHASE.AUCTION:
      case MARKT_PHASE.POSTAUCTION:
        return roomData.highestBid;

      case MARKT_PHASE.GOLD_CARD:
      case MARKT_PHASE.GOLD_POST:
      case MARKT_PHASE.GOLD_PAYUP:
        return roomData.goldCardStoppedAt;

      default:
        return "";
    }
  };

  const showTimer = isTimerVisible();
  const highestBidder = getHighesBidder();
  const bidAmount = getBidValue();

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
  const dialogBanana = (
    <Dialog header="Frucht zum Negieren wählen" visible={dialogBananaVisible} onHide={() => setDialogBananaV(false)}>
      {bananaNegierFrüchte.map((card) => (
        <button
          key={card.cardId}
          onClick={() => {
            setDialogBananaV(false);
            sendAction("BANANA_NEGATE", { fruitId: card.fruitId });
          }}
        >
          {card.name}
        </button>
      ))}
    </Dialog>
  );

  const giveCardBar = giveCardVisible ? (
    <div className="action-bar">
      <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>An mich</button>
      <button onClick={() => sendAction("GIVECARD", { cardWinner: giveCardReceiver })}>An Käufer</button>
    </div>
  ) : null;

  // ─────────────────────────────────────────
  // RETURN
  // ─────────────────────────────────────────
  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {dialogSelPlayer}
      {dialogSelCard}
      {dialogBanana}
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
                {roomData.marktPhase === MARKT_PHASE.CALCPOINTS && <span className="opponent-card-points">{player?.totalPoints} Pkt</span>}
                <span className="opponent-card-name">
                  {isMe && "› "}
                  {player.username ?? player.id}
                  {isMe && " ‹"}
                </span>
                <div className="opponent-fruit-row">
                  {Object.values(
                    player.hand.reduce((acc, c) => {
                      if (!acc[c.fruitId]) acc[c.fruitId] = { name: c.name, value: c.value, count: 0, golden: false };
                      if (c.golden) acc[c.fruitId].golden = true;
                      else acc[c.fruitId].count++;
                      return acc;
                    }, {}),
                  ).map((f) => (
                    <div key={f.name} className={`opponent-fruit-chip ${f.golden && f.count === 0 ? "opponent-fruit-chip--golden" : ""}`}>
                      <img src={`/fruits/${f.name}.png`} alt={f.name} />
                      <span>{f.value}</span>
                      {f.count > 1 && <span className="opponent-fruit-count">×{f.count}</span>}
                      {f.golden && <span className="opponent-fruit-golden">✨</span>}
                    </div>
                  ))}
                </div>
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
            <span className="auction-timer-value">{auctionTimer > 0 ? auctionTimer : ""}</span>
            <span className="auction-timer-bidder">{bidAmount}</span>
          </div>
        )}
      </div>

      {/* HAGGLE */}
      {(roomData.marktPhase === MARKT_PHASE.HAGGLE || roomData.marktPhase === MARKT_PHASE.HAGGLEREVEAL) && roomData.haggle && (
        <HaggleView haggle={roomData.haggle} marktPhase={roomData.marktPhase} CHIP_FARBEN={CHIP_FARBEN} />
      )}

      {/* BANANACHIPS */}

      {/* ACTION BAR */}
      <div className="action-bar">
        <button onClick={() => sendAction("DRAW_CARD")} disabled={roomData.marktPhase !== MARKT_PHASE.IDLE || roomData.currentPlayer !== myPlayer.id || roomData.deckCount === 0}>
          Karte ziehen
        </button>
        <button onClick={() => setDialogSelPlayerV(true)} disabled={roomData.marktPhase !== MARKT_PHASE.IDLE || roomData.currentPlayer !== myPlayer.id}>
          Handeln
        </button>
      </div>
      {roomData.marktPhase === MARKT_PHASE.GOLD_CARD && roomData.currentPlayer !== myPlayer.id && (
        <button
          onClick={() => {
            sendAction("GOLDCARDSTOP");
          }}
        >
          STOP
        </button>
      )}
      {/* DECIDE BANANA SCORE */}
      {roomData.marktPhase === MARKT_PHASE.ENDGAME && roomData.currentPlayer === myPlayer.id && (
        <button onClick={() => setDialogBananaV(true)}>Frucht zum negieren der Banane</button>
      )}

      {/* DECIDE CARDWINNER */}
      {giveCardBar}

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
        <button
          key="TAKE_BANANA"
          onClick={() => {
            sendAction("BANANA_TAKE");
          }}
        >
          Banane Nehmen
        </button>
      )}

      <DndContext onDragEnd={handleDrop}>
        {/* Einsatzbereich - nur wenn showChipBar */}
        {showEinsatzbereich && (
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
            <Chip key={value} wert={Number(value)} count={count} disabled={!chipBarActive} />
          ))}
        </div>
      </DndContext>

      {/* Spielerhand */}
      <div className="hand">
        {sortiertGruppen.map(([fruitId, cards]) => (
          <div key={fruitId} className="hand-row">
            {cards.map((card, index) => (
              <HandCard key={card.cardId} card={card} index={index} />
            ))}
          </div>
        ))}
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
