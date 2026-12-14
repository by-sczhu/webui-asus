import test from "node:test";
import assert from "node:assert/strict";
import { normalizeState, shouldInjectTab, planTabThemeChange, THEME_CSS_FILE } from "../extension/theme-controller.js";

test("normalizes persisted state and defaults to stock", () => {
  assert.deepEqual(normalizeState({}), { origin: "", theme: "stock" });
  assert.deepEqual(normalizeState({ origin: "https://router.local", theme: "invalid" }), { origin: "https://router.local", theme: "stock" });
  assert.deepEqual(normalizeState({ origin: "https://router.local", theme: "rog" }), { origin: "https://router.local", theme: "rog" });
});

test("injects only on exact origin while ROG theme is enabled", () => {
  const state = { origin: "https://192.168.1.1", theme: "rog" };
  assert.equal(shouldInjectTab("https://192.168.1.1/index.asp", state), true);
  assert.equal(shouldInjectTab("https://192.168.1.10/index.asp", state), false);
  assert.equal(shouldInjectTab("http://192.168.1.1/index.asp", state), false);
});

test("stock toggle and navigation plan remove existing CSS", () => {
  const stock = { origin: "https://192.168.1.1", theme: "stock" };
  assert.equal(planTabThemeChange("https://192.168.1.1/Advanced_LAN_Content.asp", stock), "remove");
  assert.equal(planTabThemeChange("https://example.com/", stock), "none");

  const rogue = { origin: "https://192.168.1.1", theme: "rog" };
  assert.equal(planTabThemeChange("https://192.168.1.1/Advanced_DHCP_Content.asp", rogue), "insert");
  assert.equal(THEME_CSS_FILE, "rog-theme.css");
});
