# Unread dots for Claude Code (web)

**Unofficial** Chrome extension. Not made by or affiliated with Anthropic.

In the Claude desktop app, a session that finished while you were elsewhere gets a blue dot in the sidebar.
On **claude.ai/code** in the browser, those dots are missing for Remote Control sessions
([anthropics/claude-code#92212](https://github.com/anthropics/claude-code/issues/92212), closed as inactive).
This extension brings them back.

- Blue dot next to every session that finished while you weren't looking at it
- The dot disappears when you open the session
- Number of unread sessions in the tab title, e.g. `(2) Claude Code`
- Click the extension icon to mark everything as read

---

## ⬇️ Download

### 👉 [**Click here to download (ZIP file)**](https://github.com/tomMezger/claude-code-unread-dots/releases/latest/download/claude-code-unread-dots.zip)

That's it, no account needed. The file lands in your **Downloads** folder.

---

## Install (about 2 minutes)

Chrome only allows one-click installs from the Chrome Web Store, so this takes 4 short steps:

1. **Unzip:** Go to your Downloads folder, right-click `claude-code-unread-dots.zip` → **Extract All…** → **Extract**.
   Move the extracted folder `claude-code-unread-dots` somewhere it can stay (for example *Documents*).
   Chrome loads the extension from this folder, so don't delete it.
2. **Open the extensions page:** In Chrome, type `chrome://extensions` into the address bar and press Enter.
3. **Turn on "Developer mode":** switch at the **top right** of that page.
4. **Load it:** Click **"Load unpacked"** (top left) → select the folder `claude-code-unread-dots` → **Select Folder**.
   Pick the folder itself (the one that contains `manifest.json`), don't open any subfolder.

Done. Reload your claude.ai tab once (**F5**).

To test: give a session a task, switch to another session, wait until the first one is done → blue dot.

---

## Update

Download the ZIP again, replace the old folder's files with the new ones,
then click the circular arrow ↻ on the extension's card in `chrome://extensions`.

## Uninstall

`chrome://extensions` → **Remove** on the extension's card.

---

## How it works

The web app shows a small "running" indicator next to a session while it's working.
When that indicator goes away while you're not looking at that session, the extension marks it unread.

**Limits**

- It only notices sessions that finish **while a claude.ai tab is open** in Chrome.
- If Anthropic changes the page layout, the dots may stop showing up. Nothing breaks, you just get no dots.
  Please open an issue in that case.

**Privacy:** The extension only reads the claude.ai page you have open. It stores the list of unread session IDs
locally in Chrome and sends nothing anywhere. No tracking, no external servers. Permissions: `storage` and `claude.ai` only.

## License

MIT
