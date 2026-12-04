// Zähler auf dem Erweiterungs-Symbol + Klick = alle als gelesen markieren.

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg && msg.type === "ccu-count" && sender.tab && sender.tab.id !== undefined) {
    const text = msg.count > 0 ? String(msg.count) : "";
    chrome.action.setBadgeText({ tabId: sender.tab.id, text });
    chrome.action.setBadgeBackgroundColor({ tabId: sender.tab.id, color: "#3b82f6" });
  }
});

chrome.action.onClicked.addListener(() => {
  chrome.storage.local.set({ unread: [] });
});
