import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Toast } from "primereact/toast";
import { Dialog } from "primereact/dialog";

import Login from "./Login";
import Lobby from "./Lobby";
import GameView from "./GameView";

import { PHASES } from "./constants.js";
import { ImpressumContent, DatenschutzContent, TermsContent } from "./legal";
import { RulesContent } from "./rules";

const socket = io(import.meta.env.VITE_SERVER_URL || "http://localhost:3001");

const VolumeControl = ({ volume, setVolume, musicVolume, setMusicVolume }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="volume-control">
      {open && (
        <div className="volume-panel" onClick={(e) => e.stopPropagation()}>
          <div className="volume-row">
            <span>🔊</span>
            <input type="range" min={0} max={1} step={0.1} value={volume} onChange={(e) => setVolume(Number(e.target.value))} />
          </div>
          <div className="volume-row">
            <span>🎵</span>
            <input type="range" min={0} max={1} step={0.1} value={musicVolume} onChange={(e) => setMusicVolume(Number(e.target.value))} />
          </div>
        </div>
      )}
      <button className="volume-toggle" onClick={() => setOpen((prev) => !prev)}>
        {open ? "✕" : "🔈"}
      </button>
    </div>
  );
};

const LegalFooter = ({ onShowImpressum, onShowDatenschutz, onShowTerms, onShowRules }) => (
  <div className="legal-footer">
    <span onClick={onShowImpressum}>Impressum</span>
    <span onClick={onShowDatenschutz}>Datenschutz</span>
    <span onClick={onShowTerms}>Datennutzung</span>
<<<<<<< HEAD
    <span onClick={onShowRules}>Regeln</span>
=======
>>>>>>> 49cc31438b3b34f6ac796b54601b9aec5d153d84
    <a href="https://ko-fi.com/R1U31ZUDYK" target="_blank">
      ☕Kofi Support
    </a>
  </div>
);
const CookieBanner = ({ onAccept }) => (
  <div className="cookie-banner">
    <span>
      Diese Anwendung verwendet nur technisch notwendige lokale Speicherung <br />
      (kein Tracking oder Analytics).
    </span>
    <button onClick={onAccept}>OK</button>
  </div>
);

function App() {
  const [username, setUsername] = useState(() => localStorage.getItem("username") || String("User_" + Math.floor(Math.random() * 9000 + 1000)));
  const [roomId, setRoomId] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("room") || "Room_" + Math.floor(Math.random() * 9000 + 1000);
  });
  const [roomData, setRoomData] = useState({ phase: "LOGIN" });
  const [message, setMSG] = useState("");

  const handleUsernameChange = (uname) => {
    setUsername(uname);
    if (!import.meta.env.DEV) {
      localStorage.setItem("username", uname);
    }
  };

  const [volume, setVolume] = useState(0.5);
  const [musicVolume, setMusicVolume] = useState(import.meta.env.DEV ? 0.1 : 0.5);

  const [showImpressum, setShowImpressum] = useState(false);
  const [showDatenschutz, setShowDatenschutz] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(!localStorage.getItem("cookiesAccepted"));
  const [showRules, setShowRules] = useState(false);

  useEffect(() => {
    socket.on("roomUpdate", (data) => {
      setRoomData(data);
    });

    socket.on("message", (msg) => {
      setMSG(msg);
    });

    return () => {
      socket.off("roomUpdate");
      socket.off("message");
    }; // ← cleanup!
  }, []);

  const join = () => {
    socket.emit("joinRoom", { roomId, username });
  };

  const sendAction = (type, payload = {}) => {
    socket.emit("execute_action", { roomId, actionType: type, payload });
  };

  return (
    <>
      {roomData?.phase === PHASES.LOGIN && (
        <Login username={username} handleUsernameChange={handleUsernameChange} roomId={roomId} setRoomId={setRoomId} onJoin={join} message={message} volume={volume} />
      )}
      {roomData?.phase === PHASES.LOBBY && <Lobby roomData={roomData} sendAction={sendAction} username={username} volume={volume} />}
      {(roomData?.phase === PHASES.PREPARING || roomData?.phase === PHASES.PLAYING) && (
        <GameView roomData={roomData} socket={socket} sendAction={sendAction} message={message} username={username} volume={volume} musicVolume={musicVolume} />
      )}

      <VolumeControl volume={volume} setVolume={setVolume} musicVolume={musicVolume} setMusicVolume={setMusicVolume} />
      <LegalFooter
        onShowImpressum={() => setShowImpressum(true)}
        onShowDatenschutz={() => setShowDatenschutz(true)}
        onShowTerms={() => setShowTerms(true)}
        onShowRules={() => setShowRules(true)}
      />

      <Dialog header="Impressum" visible={showImpressum} onHide={() => setShowImpressum(false)}>
        <ImpressumContent />
      </Dialog>
      <Dialog header="Datenschutzerklärung" visible={showDatenschutz} onHide={() => setShowDatenschutz(false)}>
        <DatenschutzContent />
      </Dialog>
      <Dialog header="Nutzungsbedingungen" visible={showTerms} onHide={() => setShowTerms(false)}>
        <TermsContent />
      </Dialog>
      <Dialog visible={showRules} onHide={() => setShowRules(false)}>
        <RulesContent />
      </Dialog>

      {showCookieBanner && (
        <CookieBanner
          onAccept={() => {
            localStorage.setItem("cookiesAccepted", "true");
            setShowCookieBanner(false);
          }}
        />
      )}
    </>
  );
}
export default App;
