import { useRef, useEffect } from "react";
import { Toast } from "primereact/toast";

const Login = ({ username, handleUsernameChange, roomId, setRoomId, onJoin, message }) => {
  const toast = useRef(null);

  useEffect(() => {
    if (message && toast.current) {
      toast.current.show({
        severity: message.severity || "info",
        detail: message.message,
        life: message.life || 3000,
      });
    }
  }, [message]);

  return (
    <div className="login">
      <Toast ref={toast} position="bottom-center" />
      <h1 className="login-title">Obstmarkt</h1>
      <p className="login-subtitle">Gib deinen Namen ein und tritt einem Raum bei</p>
      <input placeholder="Dein Name" value={username} onChange={(e) => handleUsernameChange(e.target.value)} />
      <input placeholder="Raum ID" value={roomId} onChange={(e) => setRoomId(e.target.value)} />
      <button onClick={onJoin}>Beitreten</button>
    </div>
  );
};

export default Login;
