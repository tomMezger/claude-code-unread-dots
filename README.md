# Claude Code Web – Ungelesen-Punkte

Kleine eigene Chrome-Erweiterung (Stand 04.12.2026). Behelf für einen bekannten Fehler:
claude.ai/code zeigt bei Remote-Control-Chats keinen «ungelesen»-Punkt
(github.com/anthropics/claude-code/issues/92212). Sobald Anthropic das behebt: Erweiterung entfernen.

## Was sie macht
- Wird ein Chat fertig (Ladekreis hört auf), während du ihn nicht offen hast → blauer Punkt rechts.
- Chat öffnen → Punkt weg. Klick aufs Erweiterungs-Symbol → alle als gelesen.
- Anzahl steht vorne im Tab-Titel, z. B. «(2) Claude», und auf dem Symbol.
- Liest nur die Seite, sendet nichts. Merkt nur etwas, solange ein claude.ai-Tab offen ist.

## Laden
chrome://extensions → Entwicklermodus ein → «Entpackte Erweiterung laden» → diesen Ordner wählen.
Gilt nur für dieses Chrome-Profil auf diesem PC (Chrome-Sync nimmt entpackte Erweiterungen nicht mit).
Anderer PC: `git clone https://github.com/tomMezger/claude-web-ungelesen.git C:\Users\tomme\github\claude-web-ungelesen`, dann laden wie oben.
Neue Version: `git pull` im Ordner, dann in chrome://extensions beim Eintrag auf «Neu laden» (Kreispfeil).

## Fehlersuche
Kommen keine Punkte: Seite schaut vermutlich anders aus als angenommen.
Auf claude.ai/code Strg+S (Webseite, vollständig) speichern, während ein Chat arbeitet,
und der KI die gespeicherte Datei geben. Oder in der Konsole `localStorage.ccuDebug = "1"`, neu laden.
