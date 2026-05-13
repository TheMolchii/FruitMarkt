import React from "react";
import { QRCodeSVG } from "qrcode.react";

const Lobby = ({ roomData, sendAction, username }) => {
  const roomUrl = `${window.location.origin}?room=${roomData.id}`;

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 12,
      padding: 24,
      flex: 1,
      minHeight: "100svh",
      background: "#0f0f1a",
      color: "#e2e8f0",
    }}>
      <h2 style={{ textAlign: "center" }}>🏰 {roomData.id}</h2>
      <p style={{ textAlign: "center", color: "#94a3b8" }}>Warte auf Spieler...</p>

      {roomData.host === username && (
        <button
          onClick={() => sendAction("START_GAME")}
          style={{ padding: 12, borderRadius: 8, border: "none", background: "#7c3aed", color: "white", fontSize: "1rem", cursor: "pointer" }}
        >
          🎮 Spiel starten
        </button>
      )}

      <hr style={{ border: "none", borderTop: "1px solid #2e2e4a" }} />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {roomData.players.map((player) => {
          const isMe = player.id === username;
          const isHost = player.id === roomData.host;

          return (
            <div key={player.id} style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: 12,
              borderRadius: 8,
              background: isMe ? "#7c3aed" : "#1a1a2e",
              border: `1px solid ${isMe ? "#a855f7" : "#2e2e4a"}`,
            }}>
              {isHost && <span>👑</span>}
              <span style={{ flex: 1 }}>{isMe ? `› ${player.id} ‹` : player.id}</span>
              {!player.connected && <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>⚠️ offline</span>}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, marginTop: "auto", paddingTop: 12, borderTop: "1px solid #2e2e4a" }}>
        <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Raum beitreten:</p>
        <QRCodeSVG value={roomUrl} size={180} />
        <p style={{ color: "#94a3b8", fontSize: "0.7rem", wordBreak: "break-all", textAlign: "center" }}>{roomUrl}</p>
      </div>
    </div>
  );
};

export default Lobby;