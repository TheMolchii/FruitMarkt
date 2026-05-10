import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";
import { Toast } from "primereact/toast";

import Login from "./Login";
import Lobby from "./Lobby";
import GameView from "./GameView";

import { PHASES } from "./constants.js";

const socket = io(window.location.hostname === "localhost" ? "http://localhost:3001" : `http://${window.location.hostname}:3001`);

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
    return <Login username={username} handleUsernameChange={handleUsernameChange} roomId={roomId} setRoomId={setRoomId} onJoin={join} message={message} />;
  }

  if (roomData?.phase === PHASES.LOBBY) {
    return <Lobby roomData={roomData} socket={socket} sendAction={sendAction} username={username} />;
  }
  if (roomData?.phase === PHASES.PREPARING || roomData?.phase === PHASES.PLAYING) {
    return <GameView roomData={roomData} socket={socket} sendAction={sendAction} message={message} username={username} />;
  }
}
export default App;
