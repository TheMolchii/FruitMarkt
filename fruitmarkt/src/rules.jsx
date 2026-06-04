export const RulesContent = () => (
  <div className="legal-page">
    <h2>Regeln</h2>
    <section>
      <h3>1. Verantwortlicher</h3>
      <p>Verantwortlich für diese Anwendung:</p>
    </section>
    <section>
      <h3>2. Hosting</h3>
      <p>Diese Anwendung wird über Vercel gehostet. Beim Besuch der Website können technisch</p>
    </section>

    <section>
      <h3>3. Lokale Speicherung</h3>
      <p>Diese Anwendung verwendet den lokalen Speicher des Browsers (Local Storage), um die Nutzung der Anwendung zu vereinfachen.</p>
      <p>Dabei können folgende Informationen lokal auf Ihrem Gerät gespeichert werden:</p>
      <ul>
        <li>gewählter Benutzername</li>
        <li>Status der Datenschutzhinweise</li>
      </ul>
      <p>Diese Daten verbleiben ausschließlich auf Ihrem Gerät und werden nicht zur Analyse oder Nachverfolgung verwendet.</p>
    </section>

    <section>
      <h3>4. Spielverbindung (Socket.IO)</h3>
      <p>
        Zur Bereitstellung der Multiplayer-Funktion wird eine technische Verbindung zwischen Ihrem Browser und dem Server hergestellt. Dabei können technisch notwendige
        Verbindungsdaten verarbeitet werden.
      </p>
    </section>
  </div>
);
