import { useEffect, useRef } from "react";

export const useMusic = (musicVolume) => {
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
};
