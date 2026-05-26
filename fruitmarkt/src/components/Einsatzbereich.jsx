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
      {topLeft && <span className={`einsatzbereich-corner top-left danger`}>{topLeft}</span>}
      {topRight && <span className={`einsatzbereich-corner top-right danger`}>{topRight}</span>}
      {bottomLeft && <span className={`einsatzbereich-corner bottom-left ${anzahl >= benötigteAnzahl ? "success" : "danger"}`}>{bottomLeft}</span>}
      {bottomRight && <span className={`einsatzbereich-corner bottom-right ${gesamt >= benötigterBetrag ? "success" : "danger"}`}>{bottomRight}</span>}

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
    </div>
  );
};

export default Einsatzbereich;
