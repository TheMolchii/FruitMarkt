import { useState } from "react";

const BietInterface = ({ sendAction }) => {
  const [bidValue, setBidValue] = useState(0);

  return (
    <div className="biet-interface">
      <div className="biet-controls">
        <button className="btn-bid-minus" onClick={() => setBidValue((v) => Math.max(0, v - 10))}>
          -10
        </button>
        <div className="biet-value">{bidValue}</div>
        <button className="btn-bid-plus" onClick={() => setBidValue((v) => v + 10)}>
          +10
        </button>
      </div>
      <button
        onClick={() => {
          sendAction("BID", { offer: bidValue });
          //setBidValue(0);
        }}
        disabled={bidValue === 0}
      >
        Bieten
      </button>
    </div>
  );
};

export default BietInterface;
