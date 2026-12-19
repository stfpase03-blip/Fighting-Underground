# Sprung, Rolle, Feger (flacher Tritt): vorerst ausgeschaltet

Der ganze Code ist noch da (js/akro.js, js/kampf.js, js/ki.js, js/steuerung.js, js/zeigen.js, js/kaempfer.js, js/technik.js A.feger).
Ausgeschaltet nur über einen Schalter. Letzter Stand mit allem an: Commit 8996598.

## Wieder einschalten
1. js/kern.js: `const AKRO=false;` auf `true` setzen. Damit gehen wieder:
   - Steuerung: Stick hoch = Sprung (schräg mit Weite), schräg runter = Rolle (steuerung.js, akro())
   - Runter + Tritt = Feger, schräg runter-vor + Tritt = Beintritt (kampf.js, attack)
   - KI springt über tiefe Tritte und rollt zurück (ki.js)
   - „Bewegungen ansehen“ zeigt Feger, Sprung, Rolle (zeigen.js)
2. index.html, Hilfe-Liste (`<dl>`): diese Zeilen wieder einsetzen (statt `<dt>Runter + Tritt</dt><dd>Beintritt</dd>`):
```
<dt>Runter + Tritt</dt><dd>Feger (wirft um, nicht zu blocken, drüberspringen)</dd><dt>Schräg runter-vor + Tritt</dt><dd>Beintritt</dd><dt>Nach oben</dt><dd>Sprung (schräg = mit Weite), tiefe Tritte gehen drunter durch</dd><dt>Schräg runter</dt><dd>Rolle vor oder zurück, hohe Treffer gehen vorbei</dd>
```
3. CLAUDE.md: den Hinweis „ausgeschaltet“ beim Punkt Sprung, Rolle, Feger entfernen.
