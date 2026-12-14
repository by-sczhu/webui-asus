export const pattern = chrome.runtime.getManifest().optional_host_permissions[0];
// Chromium host permissions cover the host. Restrict CSS to the admin port.
const legacyOrigin = new URL(pattern).origin;
export const routerOrigin = legacyOrigin + ":8443";

export async function getRouterState() {
  const state = await chrome.storage.local.get(["origin", "theme"]);
  // Read 1.0.1 preferences without overwriting concurrent theme changes.
  if (state.origin === legacyOrigin) state.origin = routerOrigin;
  return state;
}
