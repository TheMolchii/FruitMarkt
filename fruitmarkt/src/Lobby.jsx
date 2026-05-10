import React from "react";
import { QRCodeSVG } from "qrcode.react";

const Lobby = ({ roomData, sendAction, username }) => {
  const roomUrl = `${window.location.origin}?room=${roomData.id}`;

  return (
    
    <div className="lobby">
      <h2 className="lobby-title">🏰 {roomData.id}</h2>
      <p className="lobby-subtitle">Warte auf Spieler...</p>

      {roomData.host === username && <button onClick={() => sendAction("START_GAME")}>🎮 Spiel starten</button>}

      <hr className="divider" />

      <div className="player-list">
        {roomData.players.map((player) => {
          const isMe = player.username === username;
          const isHost = player.id === roomData.host;

          return (
            <div key={player.id} className={`player-item ${isMe ? "player-me" : ""}`}>
              {isHost && <span>👑</span>}
              <span className="player-name">{isMe ? `› ${player.username} ‹` : player.username}</span>
              {!player.connected && <span className="player-offline">⚠️ offline</span>}
            </div>
          );
        })}
      </div>
      <div className="lobby-qr">
        <p className="lobby-qr-label">Raum beitreten:</p>
        <QRCodeSVG value={roomUrl} size={180} />
        <p className="lobby-qr-url">{roomUrl}</p>
      </div>
    </div>
  );
};

export default Lobby;
