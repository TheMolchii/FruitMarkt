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
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
      {Object.entries(verfügbareChips).map(([value, count]) => (
        <Chip key={value} wert={Number(value)} count={count} disabled={!chipBarActive} marktPhase={marktPhase} />
      ))}
    </div>
  </DndContext>
);

export default ChipArea;
