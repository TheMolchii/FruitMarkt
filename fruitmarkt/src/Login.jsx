import { useRef, useEffect } from "react";
import { Toast } from "primereact/toast";

const Login = ({ username, handleUsernameChange, roomId, setRoomId, onJoin, message, volume }) => {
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 12,
        padding: 24,
        flex: 1,
        justifyContent: "center",
        minHeight: "100svh",
        color: "#5c0e6b",
      }}
    >
      <Toast ref={toast} position="bottom-center" />
      <h1 style={{ textAlign: "center", fontSize: "2rem", fontWeight: "bold" }}>Obstmarkt</h1>
      <p style={{ textAlign: "center", color: "#000000" }}>Gib deinen Namen ein und tritt einem Raum bei</p>
      <input
        placeholder="Dein Name"
        value={username}
        onChange={(e) => handleUsernameChange(e.target.value)}
        style={{ padding: 12, borderRadius: 8, border: "1px solid #2e2e4a", background: "#1a1a2e", color: "#e2e8f0", fontSize: "1rem" }}
      />
      <input
        placeholder="Raum ID"
        value={roomId}
        onChange={(e) => setRoomId(e.target.value)}
        style={{ padding: 12, borderRadius: 8, border: "1px solid #2e2e4a", background: "#1a1a2e", color: "#e2e8f0", fontSize: "1rem" }}
      />
      <button onClick={onJoin} style={{ padding: 12, borderRadius: 8, border: "none", background: "#7c3aed", color: "white", fontSize: "1rem", cursor: "pointer" }}>
        Beitreten
      </button>
    </div>
  );
};

export default Login;
