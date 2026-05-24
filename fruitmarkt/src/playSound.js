export const playSound = (file, volume) => {
  const audio = new Audio(`/audio/${file}`);
  audio.volume = volume;
  audio.play().catch(() => {});
};
