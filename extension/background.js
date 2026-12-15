import { routerOrigin, pattern, getRouterState } from "./router.js";
import { urlMatchesOrigin } from "./origin.js";
import { THEME_CSS_FILE, BOX_CSS_FILE, shouldInjectTab } from "./theme-controller.js";

async function updateTab(tab, state, target = { tabId: tab.id }) {
  if (!tab.url || !urlMatchesOrigin(tab.url, routerOrigin)) return;
  const css = { target, files: [THEME_CSS_FILE], origin: "USER" };
  const box = { ...css, files: [BOX_CSS_FILE] };
  await Promise.all([chrome.scripting.removeCSS(box), chrome.scripting.removeCSS(css)]);
  if (shouldInjectTab(tab.url, state)) {
    await chrome.scripting.insertCSS(css);
    if (state.theme === "box") await chrome.scripting.insertCSS(box);
  }
}

// Register only after host permission is granted. Use document IDs to avoid
// styling an unrelated page if an iframe navigates during the storage read.
const frameId = "tx-rog-frame";
async function refreshTabs() {
  const state = await getRouterState();
  const enabled = shouldInjectTab(routerOrigin, state) &&
    await chrome.permissions.contains({ origins: [pattern] });
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [frameId] });
  if (enabled && !registered.length) {
    await chrome.scripting.registerContentScripts([{
      id: frameId, matches: [pattern], allFrames: true,
      js: ["frame.js"], runAt: "document_start"
    }]);
  } else if (!enabled && registered.length) {
    await chrome.scripting.unregisterContentScripts({ ids: [frameId] });
  }
  const tabs = await chrome.tabs.query({});
  await Promise.all(tabs.filter(tab => tab.url && urlMatchesOrigin(tab.url, routerOrigin))
    .map(async tab => {
      await updateTab(tab, state);
      // Notify frames already loaded before enabling or disabling the theme.
      const frames = await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true }, func: () => location.origin
      });
      await Promise.all(frames.filter(frame => frame.frameId !== 0 && frame.result === routerOrigin)
        .map(frame => updateTab(tab, state, { tabId: tab.id, documentIds: [frame.documentId] })));
    }));
}

chrome.tabs.onUpdated.addListener(async (id, change, tab) => {
  if (change.status !== "complete" || !tab.url || !urlMatchesOrigin(tab.url, routerOrigin)) return;
  await updateTab(tab, await getRouterState()).catch(console.warn);
});
chrome.runtime.onStartup.addListener(() => refreshTabs().catch(console.warn));
chrome.runtime.onInstalled.addListener(() => refreshTabs().catch(console.warn));
chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (message?.type === "frameReady" && sender.tab && sender.documentId &&
      urlMatchesOrigin(sender.url, routerOrigin) && urlMatchesOrigin(sender.tab.url, routerOrigin)) {
    getRouterState().then(state => updateTab(sender.tab, state,
      { tabId: sender.tab.id, documentIds: [sender.documentId] }))
      .then(() => reply(true), () => reply(false));
    return true;
  }
  if (message?.type !== "refreshTheme") return;
  refreshTabs().then(() => reply(true), () => reply(false));
  return true;
});
