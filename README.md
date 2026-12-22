# Mannheim Schach – Die Quadrate-Edition

Ein 3-D-Schachspiel (Single Player gegen den Computer), bei dem das Schachbrett die
Mannheimer Innenstadt mit ihren Quadraten darstellt: Die Felder sind **A1 bis H8**
und tragen ihre echten Mannheimer Quadrat-Namen (z. B. Q4, K6, A1). Der Wasserturm
steht als Wahrzeichen neben dem Brett.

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
