import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { CHIPS, MARKT_PHASE, CHIP_FARBEN } from "./constants";
import { DndContext } from "@dnd-kit/core";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { Dialog } from "primereact/dialog";
import { motion, AnimatePresence } from "framer-motion";
import "primereact/resources/themes/lara-dark-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

const Chip = ({ wert, count, disabled, marktPhase }) => {
  const isZeroChip = wert === 0;
  const isEmpty = count === 0;
  const isAuction = marktPhase === MARKT_PHASE.AUCTION;
  const isPayup = marktPhase === MARKT_PHASE.PAYUP;
  const isBananaPhase = marktPhase === MARKT_PHASE.BANANA_CARD;
  const isGoldPayup = marktPhase === MARKT_PHASE.GOLD_PAYUP;

  const disab =
    disabled ||
    (isEmpty && !isAuction) || // leer → disabled außer bei Auktion
    (isAuction && isZeroChip) || // Auktion → 0er Chip disabled
    (isPayup && isZeroChip); // Payup → 0er Chip disabled
  //(isBananaPhase && isZeroChip) || // Wenn bananaphase und 0er Chip, einblenden.
  //(isGoldPayup && isZeroChip); //Wenn goldPayup und 0er Chip -> einblenden

  const showSquare = isAuction || isBananaPhase;

  const chipColor = isEmpty && !isAuction ? "var(--surface-2)" : (CHIP_FARBEN[wert] ?? "gray");

  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: `chip-${wert}`,
    disabled: disab,
  });

  const style = {
    transform: transform ? `translate(${transform.x}px, ${transform.y}px)` : undefined,
    "--chip-color": chipColor,
    zIndex: transform ? 999 : "auto",
    opacity: disab ? 0.7 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={`chip ${disab ? "disabled" : ""} ${showSquare ? "square" : ""}`} {...listeners} {...attributes}>
      <span>{wert}</span>
      <span className="chip-count">{count}</span>
    </div>
  );
};

const Einsatzbereich = ({ ausgewählt, gesamt, anzahl, benötigteAnzahl, benötigterBetrag }) => {
  const { setNodeRef, isOver } = useDroppable({ id: "einsatz" });

  const topLeft = benötigteAnzahl > 0 ? `Benötigt: ${benötigteAnzahl}` : null;
  const topRight = benötigterBetrag > 0 ? `${benötigterBetrag} 🪙` : null;
  const bottomLeft = benötigteAnzahl > 0 ? `Anzahl: ${anzahl}` : null;
  const bottomRight = benötigterBetrag > 0 ? `Gesamt: ${gesamt} 🪙` : null;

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

const HaggleView = ({ roomData, CHIP_FARBEN }) => {
  const isReveal = roomData.marktPhase === MARKT_PHASE.HAGGLEREVEAL;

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
        <span className="haggle-participant-name">🛒 {roomData.cardBuyer}</span>
        <ChipBlind chips={roomData.cardBuyerChips} />
      </div>
      <div className="haggle-participant">
        <span className="haggle-participant-name">🏪 {roomData.cardSeller}</span>
        <ChipBlind chips={roomData.cardSellerChips} />
      </div>
    </div>
  );
};

const ChipTransfer = ({ data, CHIP_FARBEN }) => {
  const chips = Object.entries(data.chips).flatMap(([val, count]) => Array(count).fill(Number(val)));

  return (
    <motion.div className="chip-transfer" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
      <div className="chip-transfer-row">
        <div className="chip-transfer-name">{data?.chipSender}</div>
        <div className="chip-transfer-chips">
          {chips.map((val, i) => (
            <motion.div
              key={i}
              className="chip"
              style={{ "--chip-color": CHIP_FARBEN[val] ?? "gray", cursor: "default", marginLeft: i === 0 || !data?.chipReceiver ? 0 : -20 }}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 30, opacity: 1 }}
              transition={{ duration: 1, delay: i * 0.1, repeat: Infinity, repeatType: "loop" }}
            >
              {val}
            </motion.div>
          ))}
        </div>
        <div className="chip-transfer-name">{data?.chipReceiver}</div>
      </div>
    </motion.div>
  );
};

const playSound = (file, volume) => {
  const audio = new Audio(`/audio/${file}`);
  audio.volume = volume;
  audio.play().catch(() => {}); // catch verhindert Fehler wenn Browser blockiert
};

const GameView = ({ roomData, socket, sendAction, message, username, volume, musicVolume }) => {
  // ─────────────────────────────────────────
  // STATES
  // ─────────────────────────────────────────
  const [dialogSelPlayerVisible, setDialogSelPlayerV] = useState(false);
  const [dialogSelCardVisible, setDialogSelCardV] = useState(false);
  const [dialogBananaVisible, setDialogBananaV] = useState(false);
  const [haggleTargetId, setHaggleTargetId] = useState();
  const [auctionTimer, setAuctionTimer] = useState(Number);
  const [ausgewählt, setAusgewählt] = useState({});
  const [chipUpdate, setChipUpdate] = useState(null);

  // ─────────────────────────────────────────
  // REFS
  // ─────────────────────────────────────────
  const toast = useRef(null);

  // ─────────────────────────────────────────
  // BERECHNETE WERTE
  // ─────────────────────────────────────────
  const isEinatzbereichVisible = () => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.PAYUP:
        return roomData.cardWinner === myPlayer.id;
      case MARKT_PHASE.HAGGLE:
        if (myPlayer.id === roomData?.cardBuyer) {
          return Object.keys(roomData?.cardBuyerChips ?? {}).length === 0;
        } else if (myPlayer.id === roomData?.cardSeller) {
          return Object.keys(roomData?.cardBuyerChips ?? {}).length > 0;
        }
      case MARKT_PHASE.AUCTION:
        return false;
      case MARKT_PHASE.GOLD_PAYUP:
        return myPlayer.id === roomData.cardWinner;
    }
  };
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
  const myPlayer = roomData?.players.find((p) => p.id === username);
  const myFruitIds = new Set(myPlayer.hand.filter((c) => !c.golden).map((c) => c.fruitId));
  const haggelbareSpiegler = roomData.players.filter((p) => p.id !== myPlayer.id).filter((p) => p.hand.some((c) => !c.golden && myFruitIds.has(c.fruitId)));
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

  const isMyTurn = roomData.currentPlayer === myPlayer.id;
  const isIdle = roomData.marktPhase === MARKT_PHASE.IDLE;

  const showDrawCard = isIdle && isMyTurn && roomData.deckCount > 0;
  const showHaggle = isIdle && isMyTurn;
  const showStop = roomData.marktPhase === MARKT_PHASE.GOLD_CARD && !isMyTurn;
  const showBananaTake = roomData.marktPhase === MARKT_PHASE.BANANA_CARD && roomData.bananaPlayer === myPlayer.id;
  const showBananaNegate = roomData.marktPhase === MARKT_PHASE.ENDGAME && isMyTurn;

  const giveCardVisible = (roomData.marktPhase === MARKT_PHASE.POSTAUCTION && isMyTurn) || (roomData.marktPhase === MARKT_PHASE.GOLD_POST && myPlayer.id === roomData.cardBuyer);

  const giveCardReceiver = roomData.marktPhase === MARKT_PHASE.POSTAUCTION ? roomData.highestBidder : roomData.cardSeller;
  const showTimer = isTimerVisible();
  const highestBidder = getHighesBidder();
  const bidAmount = getBidValue();

  // ─────────────────────────────────────────
  // EFFECTS
  // ─────────────────────────────────────────
  useEffect(() => {
    socket.on("CHIPUPDATE", (data) => {
      setChipUpdate(data);
      setTimeout(() => setChipUpdate(null), 3000); // nach 3s ausblenden
    });

    return () => {
      socket.off("CHIPUPDATE");
    };
  }, []);

  useEffect(() => {
    if (!roomData.highestBidEndsAt) {
      setAuctionTimer(0);
      return;
    }

    const tick = () => {
      const timeLeft = Math.round((roomData.highestBidEndsAt - Date.now()) / 1000 / 2);
      setAuctionTimer(Math.max(0, timeLeft));
      if (roomData.marktPhase === MARKT_PHASE.AUCTION || roomData.marktPhase === MARKT_PHASE.GOLD_CARD) {
        playSound(`femaleVoice/${timeLeft}.ogg`, volume);
        if (timeLeft === 0) {
          playSound("chop.ogg", volume);
          setTimeout(() => playSound("chop.ogg", volume), 300);
        }
      }
    };

    tick();
    const interval = setInterval(tick, 2000);
    return () => clearInterval(interval);
  }, [roomData.highestBidEndsAt]);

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
      const timeLeft = Math.round((roomData.auctionEndsAt - Date.now()) / 1000 / 2);
      setAuctionTimer(Math.max(0, timeLeft));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [roomData.auctionEndsAt]);

  useEffect(() => {
    switch (roomData.marktPhase) {
      case MARKT_PHASE.DRAW_CARD:
        playSound("cardAudio/card-place-2.ogg", volume);
        break;
      case MARKT_PHASE.AUCTION:
        playSound("auction.mp3", volume);
        break;
      case MARKT_PHASE.CALCPOINTS:
        playSound("win.mp3", volume);
        break;
    }
  }, [roomData.marktPhase]);

  const musicRef = useRef(null);

  useEffect(() => {
    musicRef.current = new Audio("shadow_Lurking.ogg");
    musicRef.current.loop = true;
    musicRef.current.volume = musicVolume;
    musicRef.current.play().catch(() => {});

    return () => {
      musicRef.current.pause();
      musicRef.current.currentTime = 0;
    };
  }, []);

  useEffect(() => {
    if (musicRef.current) {
      musicRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  const prevChipsRef = useRef(null);

  useEffect(() => {
    if (!prevChipsRef.current) {
      prevChipsRef.current = myPlayer.chips;
      return;
    }

    const prevTotal = Object.values(prevChipsRef.current).reduce((s, c) => s + c, 0);
    const currTotal = Object.values(myPlayer.chips).reduce((s, c) => s + c, 0);

    if (currTotal > prevTotal) {
      playSound("cardAudio/chips-handle-6.ogg", volume); // Chips bekommen
    } else if (currTotal < prevTotal) {
      playSound("cardAudio/chips-handle-6.ogg", volume); // Chips verloren
    }

    prevChipsRef.current = myPlayer.chips;
  }, [myPlayer.chips]);

  useEffect(() => {
    const handleClick = (e) => {
      if (e.target.tagName === "BUTTON") {
        playSound("click.ogg", volume);
      }
    };

    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [volume]);

  // ─────────────────────────────────────────
  // HANDLER
  // ─────────────────────────────────────────
  const handleDrop = (event) => {
    //if (!event.over) return;

    const wert = Number(event.active.id.replace("chip-", ""));

    switch (roomData.marktPhase) {
      case MARKT_PHASE.AUCTION:
        sendAction("BID", { offer: wert });
        break;
      case MARKT_PHASE.BANANA_CARD:
        sendAction("BANANA_PAY", { offer: wert });
        break;
      default:
        //if (!event.over) return;
        if (roomData.marktPhase === MARKT_PHASE.PAYUP && ausgewähltGesamt + wert > roomData.highestBid) return;
        if (roomData.marktPhase === MARKT_PHASE.GOLD_PAYUP && ausgewähltAnzahl + 1 > roomData.goldCardStoppedAt) return;
        setAusgewählt((prev) => ({ ...prev, [wert]: (prev[wert] ?? 0) + 1 }));
        break;
    }
    playSound("cardAudio/chips-handle-1.ogg", volume);
  };
  // ─────────────────────────────────────────
  // SICHTBARKEIT
  // ─────────────────────────────────────────

  const showEinsatzbereich = isEinatzbereichVisible();
  const isBananaPhase = roomData.marktPhase === MARKT_PHASE.BANANA_CARD && roomData.bananaPlayer === myPlayer.id;
  const isAuctionPhase = roomData.marktPhase === MARKT_PHASE.AUCTION && roomData.currentPlayer !== myPlayer.id;
  const chipBarActive = isAuctionPhase || isBananaPhase || isEinatzbereichVisible();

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

  const btnDrawCard = <button onClick={() => sendAction("DRAW_CARD")}>Karte ziehen</button>;
  const btnHaggle = (
    <button onClick={() => setDialogSelPlayerV(true)} disabled={haggelbareSpiegler.length === 0}>
      Handeln
    </button>
  );
  const btnStop = <button onClick={() => sendAction("GOLDCARDSTOP")}>STOP</button>;
  const btnGiveCardMe = <button onClick={() => sendAction("GIVECARD", { cardWinner: myPlayer.id })}>Karte an mich</button>;
  const btnGiveCardBuyer = (
    <button onClick={() => sendAction("GIVECARD", { cardWinner: giveCardReceiver })}>Karte an {roomData.highestBidder ? roomData.highestBidder : roomData.cardSeller}</button>
  );
  const btnBananaTake = (
    <button
      onClick={() => {
        sendAction("BANANA_TAKE");
        playSound("cardAudio/card-shove-1.ogg", volume);
      }}
    >
      Banane Nehmen
    </button>
  );
  const btnBananaNegate = <button onClick={() => setDialogBananaV(true)}>Frucht zum negieren der Banane</button>;

  const gegnerGrid = (
    <div className="opponent-grid-wrapper">
      <div className="opponent-grid">
        {roomData.players.map((player) => {
          return (
            <div key={player.id} className={`opponent-card ${player.id === roomData.currentPlayer ? "current" : ""} ${player.connected ? "" : "offline"}`}>
              {roomData.marktPhase === MARKT_PHASE.CALCPOINTS && <span className="opponent-card-points">{player?.totalPoints} Pkt</span>}
              <span className="opponent-card-name">
                {player.id === myPlayer.id && "› "}
                {player.id}
                {player.id === myPlayer.id && " ‹"}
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
          );
        })}
      </div>
    </div>
  );

  const deck = (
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

  const spielerHand = (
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
  const bananaChipList = Object.values(roomData.bananaChips ?? {}).reduce((acc, count) => acc + count, 0);

  const bananaChips = (
    <div style={{ display: "flex", alignItems: "center" }}>
      {Array(bananaChipList)
        .fill(null)
        .map((_, i) => (
          <div key={i} className="chip" style={{ "--chip-color": "gray", cursor: "default", marginLeft: i === 0 ? 0 : -20, border: "3px solid var(--border)" }} />
        ))}
    </div>
  );

  const StatusBanner = ({ roomData, auctionTimer, winner }) => {
    const currentCardName = roomData.currentCards?.[0]?.name ?? "";
    const currentPlayer = roomData.currentPlayer ?? "";
    const highestBidder = roomData.highestBidder ?? "";
    const highestBid = roomData.highestBid ?? 0;

    const getStatus = () => {
      switch (roomData.marktPhase) {
        case MARKT_PHASE.IDLE:
          return { title: `⚔️ ${currentPlayer} ist am Zug`, subtitle: "" };

        case MARKT_PHASE.DRAW_CARD:
          return { title: `🃏 ${currentCardName} wurde gezogen`, subtitle: auctionTimer > 0 ? `Auktion startet in ${auctionTimer}s` : "Auktion startet gleich..." };

        case MARKT_PHASE.GOLD_CARD:
          return { title: `✨ Goldene ${currentCardName} gezogen!`, subtitle: auctionTimer > 0 ? `Noch ${auctionTimer}s zum Stoppen` : "" };

        case MARKT_PHASE.GOLD_POST:
          return { title: `⏳ ${currentPlayer} entscheidet wer die Karte bekommt`, subtitle: "" };

        case MARKT_PHASE.GOLD_PAYUP:
          return { title: `🪙 Zahlung für goldene Karte`, subtitle: `Es sollen ${roomData.goldCardStoppedAt} Chips an ${roomData.chipWinner} gezahlt werden` };

        case MARKT_PHASE.BANANA_CARD:
          return { title: `🍌 Bananenkarte!`, subtitle: `${roomData.bananaPlayer} – Bieten oder Nehmen?` };

        case MARKT_PHASE.AUCTION:
          return { title: `🔨 Auktion läuft!`, subtitle: highestBidder ? "" : "Noch kein Gebot" };

        case MARKT_PHASE.POSTAUCTION:
          return { title: `⏳ ${currentPlayer} entscheidet wer die Karte bekommt`, subtitle: highestBidder ? `` : "" };

        case MARKT_PHASE.PAYUP:
          return { title: `${roomData.cardWinner} muss ${highestBid}🪙 zahlen!`, subtitle: "" };

        case MARKT_PHASE.HAGGLE:
          return { title: `🤝 Handel läuft...`, subtitle: `${roomData.cardBuyer} kauft von ${roomData.cardSeller}` };

        case MARKT_PHASE.HAGGLEREVEAL:
          return { title: `👀 Angebote werden aufgedeckt!`, subtitle: `${roomData.cardBuyer} vs ${roomData.cardSeller}` };

        case MARKT_PHASE.PAYTIME:
          return { title: `🪙 Chips werden verteilt...`, subtitle: "" };

        case MARKT_PHASE.ENDGAME:
          return { title: `🍌 Banane wird ausselektiert`, subtitle: `${currentPlayer} wählt eine Frucht` };

        case MARKT_PHASE.CALCPOINTS:
          return { title: `🏆 Gewinner: ${winner?.id ?? ""}`, subtitle: `${winner?.totalPoints ?? 0} Punkte` };

        default:
          return { title: "...", subtitle: "" };
      }
    };

    const { title, subtitle } = getStatus();

    return (
      <div className="status-banner">
        <span className="status-title">{title}</span>
        {subtitle && <span className="status-subtitle">{subtitle}</span>}
      </div>
    );
  };

  // ─────────────────────────────────────────
  // RETURN
  // ─────────────────────────────────────────
  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {dialogSelPlayer}
      {dialogSelCard}
      {dialogBanana}

      {/* GEGNER GRID */}
      {gegnerGrid}

      {/* DECK */}
      {deck}

      <AnimatePresence>{chipUpdate && <ChipTransfer data={chipUpdate} CHIP_FARBEN={CHIP_FARBEN} />}</AnimatePresence>

      {/* HAGGLE */}
      {(roomData.marktPhase === MARKT_PHASE.HAGGLE || roomData.marktPhase === MARKT_PHASE.HAGGLEREVEAL) && <HaggleView roomData={roomData} CHIP_FARBEN={CHIP_FARBEN} />}

      {/* Status Banner */}
      <StatusBanner roomData={roomData} auctionTimer={auctionTimer} winner={winner} />

      {bananaChips}
      {/* ACTION BAR */}
      <div className="action-bar">
        {showDrawCard && btnDrawCard}
        {showHaggle && btnHaggle}
        {showStop && btnStop}
        {giveCardVisible && btnGiveCardMe}
        {giveCardVisible && btnGiveCardBuyer}
        {showBananaTake && btnBananaTake}
        {showBananaNegate && btnBananaNegate}
      </div>

      <DndContext onDragEnd={handleDrop}>
        {/* Einsatzbereich */}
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
            <Chip key={value} wert={Number(value)} count={count} disabled={!chipBarActive} marktPhase={roomData.marktPhase} />
          ))}
        </div>
      </DndContext>

      {/* Spielerhand */}
      {spielerHand}

      {/* DEBUG */}
      {import.meta.env.DEV && (
        <details className="debug">
          <summary>🔍 Debug</summary>
          <pre>{JSON.stringify(roomData, null, 2)}</pre>
        </details>
      )}
    </div>
  );
};

export default GameView;
