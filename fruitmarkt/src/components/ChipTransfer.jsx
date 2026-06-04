import { motion } from "framer-motion";
import { CHIP_FARBEN } from "../constants";

const ChipTransfer = ({ data }) => {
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

export default ChipTransfer;
