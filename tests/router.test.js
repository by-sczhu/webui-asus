import test from "node:test";
import assert from "node:assert/strict";
import manifest from "../extension/manifest.json" with { type: "json" };

test("8443 page loads with 1.0.1 preferences and ignores other ports", async () => {
  let stored = { origin: "https://10.0.0.252", theme: "rog" };
  let updated;
  const calls = [];
  const event = { addListener() {} };
  globalThis.chrome = {
    runtime: { getManifest: () => manifest, onStartup: event, onInstalled: event, onMessage: event },
    storage: { local: { get: async () => ({ ...stored }) } },
    tabs: { onUpdated: { addListener(fn) { updated = fn; } } },
    scripting: { removeCSS: () => calls.push("remove"), insertCSS: ({files}) => calls.push(files[0]) }
  };
  await import("../extension/background.js");
  const load = url => updated(1, {status: "complete"}, {id: 1, url});
  const page = "https://10.0.0.252:8443/index.asp";
  await load("https://10.0.0.252/index.asp");
  await load("http://10.0.0.252:8443/index.asp");
  await load("https://10.0.0.252:9443/index.asp");
  assert.deepEqual(calls, []);
  await load(page);
  assert.deepEqual(calls.splice(0), ["remove", "remove", "rog-theme.css"]);
  stored.theme = "stock";
  await load(page);
  assert.deepEqual(calls.splice(0), ["remove", "remove"]);
  stored = { origin: new URL(page).origin, theme: "rog" };
  await load(page);
  assert.deepEqual(calls, ["remove", "remove", "rog-theme.css"]);
  stored.theme = "box";
  calls.length = 0;
  await load(page);
  assert.deepEqual(calls, ["remove", "remove", "rog-theme.css", "box.css"]);
});
