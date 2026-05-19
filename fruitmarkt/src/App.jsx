import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Toast } from "primereact/toast";

import Login from "./Login";
import Lobby from "./Lobby";
import GameView from "./GameView";

import { PHASES } from "./constants.js";

const socket = io(window.location.hostname === "localhost" ? "http://localhost:3001" : `http://${window.location.hostname}:3001`);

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
    //localStorage.setItem("username", uname);//Ausgemacht wegen DEV mit multiple tabs
  };

  const [volume, setVolume] = useState(0.1);
  const [musicVolume, setMusicVolume] = useState(0.5);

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

  if (roomData?.phase === PHASES.LOGIN) {
    return (
      <>
        <Login username={username} handleUsernameChange={handleUsernameChange} roomId={roomId} setRoomId={setRoomId} onJoin={join} message={message} volume={volume} />
        <VolumeControl volume={volume} setVolume={setVolume} musicVolume={musicVolume} setMusicVolume={setMusicVolume} />
      </>
    );
  }

  if (roomData?.phase === PHASES.LOBBY) {
    return (
      <>
        <Lobby roomData={roomData} sendAction={sendAction} username={username} volume={volume} />
        <VolumeControl volume={volume} setVolume={setVolume} musicVolume={musicVolume} setMusicVolume={setMusicVolume} />
      </>
    );
  }
  if (roomData?.phase === PHASES.PREPARING || roomData?.phase === PHASES.PLAYING) {
    return (
      <>
        <GameView roomData={roomData} socket={socket} sendAction={sendAction} message={message} username={username} volume={volume} musicVolume={musicVolume} />
        <VolumeControl volume={volume} setVolume={setVolume} musicVolume={musicVolume} setMusicVolume={setMusicVolume} />
      </>
    );
  }
}
export default App;
