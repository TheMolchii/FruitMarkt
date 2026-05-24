import { useDroppable } from "@dnd-kit/core";
import { CHIP_FARBEN } from "../constants";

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

export default Einsatzbereich;
