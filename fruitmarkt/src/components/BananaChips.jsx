const BananaChips = ({ bananaChips }) => {
  const count = Object.values(bananaChips ?? {}).reduce((acc, n) => acc + n, 0);

  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      {Array(count)
        .fill(null)
        .map((_, i) => (
          <div key={i} className="chip" style={{ "--chip-color": "gray", cursor: "default", marginLeft: i === 0 ? 0 : -20, border: "3px solid var(--border)" }} />
        ))}
    </div>
  );
};

export default BananaChips;
