# Mannheim Schach – Die Quadrate-Edition

Ein 3-D-Schachspiel (Single Player gegen den Computer), bei dem das Schachbrett die
Mannheimer Innenstadt mit ihren Quadraten darstellt: Die Felder sind **A1 bis H8**
und tragen ihre echten Mannheimer Quadrat-Namen (z. B. A4, B6, G1).

Jedes Feld zeigt eine kleine 3-D-Replik des berühmtesten Gebäudes seines Quadrats
(z. B. Barockschloss in **B6**, Jesuitenkirche & Alte Sternwarte in **A4**, Museum
Schillerhaus in **B5**, Alte Börse in **E4**, St. Sebastian & Altes Rathaus in **G1**,
Museum Zeughaus in **C5**). Per Mouse-over erscheint der Name des Gebäudes.

Um das Brett herum stehen als 3-D-Modelle die Wahrzeichen **Wasserturm**,
**Rosengarten**, **Hauptbahnhof**, **Jungbusch-Kirche** und **Jungbusch-Moschee**
(Yavuz-Sultan-Selim-Moschee).

## Starten

Öffne `index.html` in einem modernen Browser (Internetverbindung nötig, da
Three.js über ein CDN geladen wird). Alternativ lokal serven:

```bash
cd mannheim-chess
python3 -m http.server 8000
# dann http://localhost:8000 aufrufen
```

## Steuerung

- Figur anklicken (Weiß), dann Zielfeld anklicken – grüne Punkte zeigen legale Züge, rote Ringe Schläge.
- Kamera: Ziehen zum Drehen, Scrollen zum Zoomen, Rechtsklick zum Schwenken.
- Schwierigkeit (Einfach/Mittel/Schwer) oben wählbar.
- Bauernumwandlung erfolgt über ein Auswahlfenster.

## Technik

- Three.js (WebGL) für die 3-D-Darstellung, Schatten, PBR-Materialien.
- Eigene Schach-Engine (`js/chess.js`): volle Regeln inkl. Rochade, En passant, Umwandlung, Schach/Schachmatt/Patt.
- Computergegner (`js/ai.js`): Negamax mit Alpha-Beta-Pruning und Figurenstellungs-Bewertung.
