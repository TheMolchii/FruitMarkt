export const ImpressumContent = () => (
  <div className="legal-page">
    <h2>Impressum</h2>

    <section>
      <p>
        <strong>Angaben gemäß § 5 DDG</strong>
      </p>

      <address>
        Mohammed Alloush <br />
        Cäsariusstr. 68 <br />
        60439 Frankfurt am Main <br />
        Deutschland
      </address>

      <p>
        E-Mail: <a href="mailto:m.alloush92@gmail.com">m.alloush92@gmail.com</a>
      </p>

      <p>
        Mobil: <a href="tel:+4917670732098">0176 70732098</a>
      </p>
    </section>

    <section>
      <p>Dies ist ein privates Hobbyprojekt. Eine freiwillige Unterstützung ist möglich.</p>
    </section>
  </div>
);

export const DatenschutzContent = () => (
  <div className="legal-page">
    <h2>Datenschutzerklärung</h2>
    <section>
      <h3>1. Verantwortlicher</h3>
      <p>Verantwortlich für diese Anwendung:</p>
      <address>
        Mohammed Alloush <br />
        Cäsariusstr. 68 <br />
        60439 Frankfurt am Main <br />
        Deutschland
      </address>
      <p>
        E-Mail: <a href="mailto:m.alloush92@gmail.com">m.alloush92@gmail.com</a>
      </p>
    </section>
    <section>
      <h3>2. Hosting</h3>
      <p>
        Diese Anwendung wird über Vercel gehostet. Beim Besuch der Website können technisch notwendige Daten (z. B. IP-Adresse, Browserinformationen oder Zeitpunkt des Zugriffs)
        verarbeitet werden, um den Betrieb und die Sicherheit der Anwendung sicherzustellen.
      </p>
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

    <section>
      <h3>5. Externe Links</h3>
      <p>Diese Anwendung kann Links zu externen Diensten (z. B. Ko-fi) enthalten. Beim Anklicken eines externen Links verlassen Sie diese Website.</p>
    </section>

    <section>
      <h3>6. Ihre Rechte</h3>
      <p>Sie haben nach den geltenden gesetzlichen Bestimmungen das Recht auf Auskunft, Berichtigung, Löschung oder Einschränkung der Verarbeitung personenbezogener Daten.</p>
    </section>

    <section>
      <h3>7. Änderungen dieser Datenschutzerklärung</h3>
      <p>Diese Datenschutzerklärung kann bei Bedarf angepasst werden.</p>
    </section>
  </div>
);

export const TermsContent = () => (
  <div className="legal-page">
    <h2>Nutzungsbedingungen</h2>

    <section>
      <h3>1. Geltungsbereich</h3>
      <p>Diese Anwendung ist ein privates, kostenloses Hobbyprojekt. Die Nutzung erfolgt freiwillig und auf eigene Verantwortung.</p>
    </section>

    <section>
      <h3>2. Nutzung der Anwendung</h3>
      <p>Es besteht kein Anspruch auf Verfügbarkeit oder bestimmte Funktionen. Die Anwendung kann jederzeit geändert, eingeschränkt oder eingestellt werden.</p>
    </section>

    <section>
      <h3>3. Verhalten der Nutzer</h3>
      <p>Nutzer verpflichten sich, die Anwendung nicht missbräuchlich zu verwenden oder technische Störungen absichtlich herbeizuführen.</p>
    </section>

    <section>
      <h3>4. Haftung</h3>
      <p>Die Nutzung erfolgt auf eigenes Risiko. Für Ausfälle, Datenverlust oder technische Fehler wird keine Haftung übernommen, soweit gesetzlich zulässig.</p>
    </section>

    <section>
      <h3>5. Freiwillige Unterstützung</h3>
      <p>Eine freiwillige Unterstützung über Ko-fi begründet keinen Anspruch auf Leistungen, Vorteile oder Verfügbarkeit der Anwendung.</p>
    </section>
  </div>
);
