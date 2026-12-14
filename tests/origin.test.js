import test from "node:test";
import assert from "node:assert/strict";
import { validateRouterOrigin, originPermissionPattern, urlMatchesOrigin } from "../extension/origin.js";

test("accepts exact HTTP and HTTPS origins", () => {
  assert.deepEqual(validateRouterOrigin("http://192.168.1.1"), { ok: true, origin: "http://192.168.1.1" });
  assert.deepEqual(validateRouterOrigin("https://router.example:8443/"), { ok: true, origin: "https://router.example:8443" });
});

test("rejects credentials, paths, queries, fragments, and non-web protocols", () => {
  for (const value of [
    "https://admin:password@router.local",
    "https://router.local/index.asp",
    "https://router.local/?p=1",
    "https://router.local/#main",
    "ftp://router.local"
  ]) {
    assert.equal(validateRouterOrigin(value).ok, false, value);
  }
});

test("creates one exact permission pattern and compares exact origins", () => {
  assert.equal(originPermissionPattern("https://192.168.50.1"), "https://192.168.50.1/*");
  assert.equal(urlMatchesOrigin("https://192.168.50.1/Advanced_Wireless_Content.asp", "https://192.168.50.1"), true);
  assert.equal(urlMatchesOrigin("https://evil.example/", "https://192.168.50.1"), false);
});
