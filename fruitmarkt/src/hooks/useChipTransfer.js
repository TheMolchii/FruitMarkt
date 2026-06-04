import { useState, useEffect } from "react";

export const useChipTransfer = (socket) => {
  const [chipUpdate, setChipUpdate] = useState(null);

  useEffect(() => {
    socket.on("CHIPUPDATE", (data) => {
      setChipUpdate(data);
      setTimeout(() => setChipUpdate(null), 3000);
    });

    return () => {
      socket.off("CHIPUPDATE");
    };
  }, []);

  return chipUpdate;
};
