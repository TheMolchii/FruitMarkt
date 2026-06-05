export const RulesContent = () => (
  <div className="legal-page">
    <h2>🍎 Obsthandel – Spielregeln</h2>
    <section>
      <h3>Spielziel</h3>
      <p>Sammle möglichst viele wertvolle Obstkörbe und passende Goldkarten. Vermeide Bananen, denn sie können dir am Spielende einen kompletten Obstkorb kosten.</p>
      <p>Wer nach der Wertung die meisten Punkte besitzt, gewinnt.</p>
    </section>

    <section>
      <h3>Spielaufbau</h3>

      <ul>
        <li>Alle Frucht-, Gold- und Bananenkarten werden gemischt.</li>
        <li>Sie bilden einen verdeckten Nachziehstapel.</li>
      </ul>

      <p>Jeder Spieler startet mit:</p>

      <ul>
        <li>2 × 0</li>
        <li>3 × 10</li>
        <li>1 × 20</li>
        <li>1 × 50</li>
      </ul>
    </section>

    <section>
      <h3>Spielablauf</h3>

      <p>Wer an der Reihe ist, entscheidet sich für genau eine Aktion:</p>

      <ol>
        <li>Versteigerung</li>
        <li>Obsthandel</li>
      </ol>

      <p>Anschließend ist der nächste Spieler an der Reihe.</p>

      <p>Zu Beginn sind meist nur Versteigerungen möglich, da noch keine passenden Früchte für einen Obsthandel vorhanden sind.</p>
    </section>

    <section>
      <h3>Versteigerung</h3>

      <p>Der aktive Spieler deckt die oberste Karte auf. Je nach Kartentyp gelten unterschiedliche Regeln.</p>

      <h4>🍏 Fruchtkarten</h4>

      <p>Vier gleiche Früchte bilden einen Obstkorb. Vollständige Obstkörbe bringen am Spielende Punkte.</p>

      <ul>
        <li>Alle anderen Spieler dürfen bieten.</li>
        <li>Der Versteigerer bietet nicht mit.</li>
        <li>Jedes Gebot muss mindestens 10 höher sein.</li>
        <li>Der Höchstbietende gewinnt die Auktion.</li>
      </ul>

      <p>
        <strong>Nach dem Zuschlag:</strong>
      </p>

      <ul>
        <li>Der Höchstbietende erhält die Fruchtkarte und zahlt an den Händer den Betrag.</li>
        <li>Oder der Händler nutzt sein Vorkaufsrecht und bezahlt den gebotenen Betrag an den Höchstbietenden.</li>
      </ul>

      <h4>🥇 Goldkarten</h4>
      <p>Zu jeder Obstsorte gibt es eine passende Goldkarte. Jede passende Goldkarte bringt später 250 Zusatzpunkte.</p>
      <ul>
        <li>Die Goldkarte wird in die Tischmitte gelegt.</li>
        <li>Es wird langsam von 10 heruntergezählt.</li>
        <li>Wer zuerst Stop ruft, erhält sie.</li>
        <li>Gezählt wird die Anzahl der Chips, nicht ihr Wert.</li>
        <li>Das Vorkaufsrecht gilt auch hier.</li>
      </ul>

      <h4>🍌 Bananenkarten</h4>
      <p>Bananen sind unerwünscht. Wer am Spielende das komplette Bananenquartett besitzt, muss einen eigenen Obstkorb aus der Wertung entfernen.</p>
      <p>Wird eine Banane aufgedeckt, beginnt der Spieler links vom Versteigerer:</p>
      <ul>
        <li>Die Banane nehmen.</li>
        <li>Oder verdeckt einen Chip danebenlegen.</li>
      </ul>

      <p>Dies geht reihum weiter, bis ein Spieler die Banane nimmt. Dieser Spieler erhält zusätzlich alle daneben abgelegten Chips.</p>
      <p>Nach einer Bananenkarte deckt derselbe Spieler sofort die nächste Karte auf.</p>

      <h4>🍑 Pfirsiche</h4>
      <p>Pfirsiche bringen frische Chips ins Spiel.</p>
      <p>Wird ein Pfirsich aufgedeckt, erhalten alle Spieler Chips aus der Bank:</p>

      <ul>
        <li>1. Pfirsich → +50</li>
        <li>2. Pfirsich → +100</li>
        <li>3. Pfirsich → +200</li>
        <li>4. Pfirsich → +500</li>
      </ul>

      <p>Danach wird der Pfirsich wie eine normale Fruchtkarte versteigert.</p>

      <h4>Besondere Regeln</h4>
      <ul>
        <li>Es wird niemals Chips gewechselt.</li>
        <li>Kannst du nicht passend zahlen, musst du höher zahlen.</li>
        <li>Kann ein Spieler sein Gebot nicht bezahlen, wird die Auktion wiederholt.</li>
      </ul>
    </section>

    <section>
      <h3>Obsthandel</h3>

      <p>Besitzen zwei Spieler dieselbe Obstsorte, kann ein Obsthandel durchgeführt werden.</p>

      <ol>
        <li>Der Herausforderer nennt die Obstsorte.</li>
        <li>Er legt ein verdecktes Gebot ab.</li>
        <li>Bluffen ist ausdrücklich erlaubt.</li>
        <li>Der Mitspieler entscheidet über Annahme oder Gegengebot.</li>
      </ol>

      <h4>Annahme</h4>

      <p>Der Mitspieler nimmt das Angebot an und gibt seine Fruchtkarte ab.</p>

      <h4>Gegengebot</h4>

      <p>Beide Spieler legen verdeckt Chips aus. Anschließend werden die Gebote verglichen.</p>

      <ul>
        <li>Wer mehr geboten hat, erhält die Frucht.</li>
        <li>Bei Gleichstand gewinnt der Herausforderer.</li>
        <li>Beide Spieler behalten das erhaltene Chips.</li>
      </ul>

      <h4>🍌 Bananenhandel</h4>

      <p>Funktioniert wie ein normaler Obsthandel – mit einer Ausnahme:</p>

      <ul>
        <li>Der Höchstbietende wird seine Bananen los.</li>
        <li>Der andere Spieler erhält die Bananen.</li>
        <li>Bei Gleichstand darf der Herausforderer die Bananen abgeben.</li>
      </ul>

      <h4>🥇 Goldkarten</h4>

      <p>Goldkarten können nicht gehandelt werden und bleiben bis zum Spielende beim Besitzer.</p>
    </section>

    <section>
      <h3>Spielende & Wertung</h3>

      <p>Sobald der Kartenstapel leer ist, können nur noch Obsthandel-Aktionen durchgeführt werden.</p>

      <p>Das Spiel endet, sobald keine weiteren Obstkörbe vervollständigt werden können.</p>

      <h4>1. Bananen prüfen</h4>

      <p>Wer das Bananenquartett besitzt, entfernt einen eigenen Obstkorb aus der Wertung.</p>

      <h4>2. Obstkörbe addieren</h4>

      <p>Addiere die Werte aller verbleibenden Obstkörbe.</p>

      <h4>3. Passende Goldkarten addieren</h4>

      <p>Jede passende Goldkarte bringt +250 Punkte.</p>

      <h4>4. Multiplizieren</h4>

      <p>Multipliziere die Summe mit der Anzahl deiner gewerteten Obstkörbe.</p>

      <h4>5. Übrige Goldkarten addieren</h4>

      <p>Jede Goldkarte ohne passenden Obstkorb bringt weitere +250 Punkte.</p>

      <p>Der Spieler mit den meisten Punkten gewinnt.</p>
    </section>

  </div>
);
