import { useState, useRef, useEffect } from "react";
import { Toast } from "primereact/toast";
import { MARKT_PHASE } from "./constants";
import { Dialog } from "primereact/dialog";
import { AnimatePresence } from "framer-motion";
import "primereact/resources/themes/lara-dark-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";
import ChipArea from "./components/ChipArea";
import HaggleView from "./components/HaggleView";
import ChipTransfer from "./components/ChipTransfer";
import StatusBanner from "./components/StatusBanner";
import OpponentGrid from "./components/OpponentGrid";
import DeckArea from "./components/DeckArea";
import PlayerHand from "./components/PlayerHand";
import BananaChips from "./components/BananaChips";
import BietInterface from "./components/BietInterface";
import { playSound } from "./playSound";
import { isEinsatzbereichVisible, isTimerVisible, getHighestBidder, getBidValue } from "./utils/gameUtils";
import { useAuctionTimer } from "./hooks/useAuctionTimer";
import { useChipTransfer } from "./hooks/useChipTransfer";
import { useChipSelection } from "./hooks/useChipSelection";
import { useGameSounds } from "./hooks/useGameSounds";
import { useMusic } from "./hooks/useMusic";

const GameView = ({ roomData, socket, sendAction, message, username, volume, musicVolume }) => {
  // ─────────────────────────────────────────
  // STATES
  // ─────────────────────────────────────────
  const [dialogSelPlayerVisible, setDialogSelPlayerV] = useState(false);
  const [dialogBananaVisible, setDialogBananaV] = useState(false);
  const [haggleTargetId, setHaggleTargetId] = useState();

  // ─────────────────────────────────────────
  // REFS
  // ─────────────────────────────────────────
  const toast = useRef(null);

  // ─────────────────────────────────────────
  // BERECHNETE WERTE
  // ─────────────────────────────────────────
  const myPlayer = roomData?.players.find((p) => p.id === username);

  // ─────────────────────────────────────────
  // HOOKS
  // ─────────────────────────────────────────
  const auctionTimer = useAuctionTimer(roomData, volume);
  const chipUpdate = useChipTransfer(socket);
  const { ausgewählt, setAusgewählt, handleDrop, ausgewähltGesamt, ausgewähltAnzahl, verfügbareChips } = useChipSelection(roomData, myPlayer.chips, sendAction, volume);
  useGameSounds(roomData.marktPhase, volume, myPlayer.chips);
  useMusic(musicVolume);

  // ─────────────────────────────────────────
  // BERECHNETE WERTE (cont.)
  // ─────────────────────────────────────────
  const myFruitIds = new Set(myPlayer.hand.filter((c) => !c.golden).map((c) => c.fruitId));
  const haggelbareSpiegler = roomData.players.filter((p) => p.id !== myPlayer.id).filter((p) => p.hand.some((c) => !c.golden && myFruitIds.has(c.fruitId)));
  const haggleTarget = roomData.players.find((p) => p.id === haggleTargetId);
  const gemeinsameFrüchte = haggleTarget?.hand
    .filter((c) => !c.golden && myFruitIds.has(c.fruitId))
    .filter((card, index, self) => self.findIndex((c) => c.fruitId === card.fruitId) === index);

  const bananaNegierFrüchte = myPlayer.hand.filter((c) => !c.golden && c.fruitId !== 1).filter((card, index, self) => self.findIndex((c) => c.fruitId === card.fruitId) === index);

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
    if (card.golden) groups[key].unshift(card);
    else groups[key].push(card);
    return groups;
  }, {});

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

  const showTimer = isTimerVisible(roomData.marktPhase);
  const highestBidder = getHighestBidder(roomData);
  const bidAmount = getBidValue(roomData);

  // ─────────────────────────────────────────
  // EFFECTS
  // ─────────────────────────────────────────
  useEffect(() => {
    if (message && toast.current) {
      toast.current.show({
        severity: message.severity || "info",
        detail: message.message,
        life: message.life || 3000,
      });
    }
  }, [message]);

  // ─────────────────────────────────────────
  // SICHTBARKEIT
  // ─────────────────────────────────────────
  const showEinsatzbereich = isEinsatzbereichVisible(roomData, myPlayer.id);
  const isBananaPhase = roomData.marktPhase === MARKT_PHASE.BANANA_CARD && roomData.bananaPlayer === myPlayer.id;
  const isAuctionPhase = roomData.marktPhase === MARKT_PHASE.AUCTION && roomData.currentPlayer !== myPlayer.id;
  const chipBarActive = isBananaPhase || showEinsatzbereich;
  const showBietInterface = roomData.marktPhase === MARKT_PHASE.AUCTION && !isMyTurn;

  // ─────────────────────────────────────────
  // JSX VARIABLEN
  // ─────────────────────────────────────────
  const dialogSelPlayer = (
    <Dialog header="Handeln mit?" visible={dialogSelPlayerVisible} onHide={() => setDialogSelPlayerV(false)} className="trade-dialog">
      <div className="trade-dialog-content">
        {haggelbareSpiegler.map((p) => {
          const cards = p.hand.filter((c) => !c.golden && myFruitIds.has(c.fruitId)).filter((card, index, self) => self.findIndex((c) => c.fruitId === card.fruitId) === index);

          return (
            <div key={p.id} className="trade-player">
              <p className="trade-player-name">{p.id}</p>

              <div className="trade-fruit-grid">
                {cards.map((card) => {
                  const buyerCount = myPlayer.hand.filter((c) => c.fruitId === card.fruitId && !c.golden).length;
                  const sellerCount = p.hand.filter((c) => c.fruitId === card.fruitId && !c.golden).length;
                  const haggleAmount = Math.min(buyerCount, sellerCount);
                  return (
                    <div
                      key={card.cardId}
                      className="trade-card"
                      onClick={() => {
                        setDialogSelPlayerV(false);
                        sendAction("HAGGLE", {
                          targetId: p.id,
                          fruitId: card.fruitId,
                        });
                      }}
                    >
                      <div className="hand-card">
                        <span className="hand-card-corner top-left">{card.value}</span>
                        <img src={`/fruits/${card.name}.png`} alt={card.name} />
                        <span className="hand-card-corner bottom-right">{card.value}</span>
                        <span className="hand-card-name">{card.name}</span>
                        {haggleAmount > 1 && <span className="opponent-fruit-count">×{haggleAmount}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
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

  // ─────────────────────────────────────────
  // RETURN
  // ─────────────────────────────────────────
  return (
    <div className="gameview">
      <Toast ref={toast} position="bottom-center" />
      {dialogSelPlayer}
      {dialogBanana}

      {/* GEGNER GRID */}
      <OpponentGrid roomData={roomData} myPlayerId={myPlayer.id} />

      {/* DECK */}
      <DeckArea roomData={roomData} showTimer={showTimer} highestBidder={highestBidder} auctionTimer={auctionTimer} bidAmount={bidAmount} />

      <AnimatePresence>{chipUpdate && <ChipTransfer data={chipUpdate} />}</AnimatePresence>

      {/* HAGGLE */}
      {(roomData.marktPhase === MARKT_PHASE.HAGGLE || roomData.marktPhase === MARKT_PHASE.HAGGLEREVEAL) && <HaggleView roomData={roomData} myPlayer={myPlayer} />}

      {/* Status Banner */}
      <StatusBanner roomData={roomData} auctionTimer={auctionTimer} winner={winner} />

      <BananaChips bananaChips={roomData.bananaChips} />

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

      {showBietInterface && <BietInterface sendAction={sendAction} />}

      <ChipArea
        handleDrop={handleDrop}
        showEinsatzbereich={showEinsatzbereich}
        ausgewählt={ausgewählt}
        setAusgewählt={setAusgewählt}
        ausgewähltAnzahl={ausgewähltAnzahl}
        ausgewähltGesamt={ausgewähltGesamt}
        benötigteAnzahl={benötigteAnzahl}
        benötigterBetrag={benötigterBetrag}
        verfügbareChips={verfügbareChips}
        chipBarActive={chipBarActive}
        marktPhase={roomData.marktPhase}
        sendAction={sendAction}
      />

      {/* Spielerhand */}
      <PlayerHand sortiertGruppen={sortiertGruppen} />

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
