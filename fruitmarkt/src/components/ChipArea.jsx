import { DndContext } from "@dnd-kit/core";
import Chip from "./Chip";
import Einsatzbereich from "./Einsatzbereich";

const ChipArea = ({
  handleDrop,
  showEinsatzbereich,
  ausgewählt,
  setAusgewählt,
  ausgewähltAnzahl,
  ausgewähltGesamt,
  benötigteAnzahl,
  benötigterBetrag,
  verfügbareChips,
  chipBarActive,
  marktPhase,
  sendAction,
}) => (
  <DndContext onDragEnd={handleDrop}>
    {showEinsatzbereich && (
      <>
        <div className="action-bar">
          <button
            onClick={() => {
              sendAction("SENDCHIPS", { chips: ausgewählt });
              setAusgewählt({});
            }}
            disabled={ausgewähltAnzahl === 0 && marktPhase !== "HAGGLE"}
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
    <div className="chip-bar-wrapper">
    <span className="chip-bar-corner top-left">
      {Object.values(verfügbareChips).reduce((sum, val) => sum + val, 0)} Chips
    </span>
    <span className="chip-bar-corner top-right">
      {Object.entries(verfügbareChips).reduce((sum, [val, count]) => sum + Number(val) * count, 0)} 🪙
    </span>
    <div className="chip-bar-chips">
      {Object.entries(verfügbareChips).map(([value, count]) => {
        if (count >= 0) return (
          <Chip key={value} wert={Number(value)} count={count} disabled={!chipBarActive} marktPhase={marktPhase} />
        );
      })}
    </div>
  </div>
  </DndContext>
);

export default ChipArea;
