import { useDraggable } from "@dnd-kit/core";
import { CHIP_FARBEN, MARKT_PHASE } from "../constants";

const Chip = ({ wert, count, disabled, marktPhase }) => {
  const isZeroChip = wert === 0;
  const isEmpty = count === 0;
  const isAuction = marktPhase === MARKT_PHASE.AUCTION;
  const isPayup = marktPhase === MARKT_PHASE.PAYUP;
  const isBananaPhase = marktPhase === MARKT_PHASE.BANANA_CARD;

  const disab =
    disabled ||
    (isEmpty && !isAuction) ||
    (isAuction && isZeroChip) ||
    (isPayup && isZeroChip);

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

export default Chip;
