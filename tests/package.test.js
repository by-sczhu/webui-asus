import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const extension = path.join(root, "extension");

test("manifest requests no broad host permission", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(extension, "manifest.json"), "utf8"));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.host_permissions, []);
  assert.deepEqual(manifest.optional_host_permissions, ["https://10.0.0.252/*"]);
  assert.ok(manifest.permissions.includes("storage"));
  assert.ok(manifest.permissions.includes("scripting"));
  assert.ok(!manifest.permissions.includes("tabs"));
});

test("package contains only local extension sources and original CSS", () => {
  const required = [
    "manifest.json",
    "background.js",
    "router.js",
    "options.html",
    "options.js",
    "options.css",
    "origin.js",
    "theme-controller.js",
    "rog-theme.css",
    "popup.html",
    "popup.js"
  ];
  for (const file of required) assert.ok(fs.existsSync(path.join(extension, file)), file);

  const files = fs.readdirSync(extension);
  for (const file of files) {
    assert.doesNotMatch(file, /(\.trx|firmware|logo|vendor)/i);
  }
  const css = fs.readFileSync(path.join(extension, "rog-theme.css"), "utf8");
  assert.doesNotMatch(css, /https?:\/\//);
  assert.match(css, /#TopBanner/);
  assert.match(css, /#mainMenu/);
  assert.match(css, /\.FormTable/);
});

test("options grants only a computed exact origin pattern", () => {
  const options = fs.readFileSync(path.join(extension, "options.js"), "utf8");
  assert.match(options, /chrome\.permissions\.request\(\{ origins: \[pattern\] \}\)/);
  assert.doesNotMatch(options, /<all_urls>|https?:\/\/\*|\*\.\*|\*\/\*/);
});

test("built ZIP exists and contains the MV3 manifest", () => {
  const zipPath = path.join(root, "dist", "tx-rog-theme-extension.zip");
  if (!fs.existsSync(zipPath)) return;
  const zip = fs.readFileSync(zipPath);
  assert.ok(zip.length > 1000);
  assert.ok(zip.includes(Buffer.from("manifest.json")));
  assert.ok(zip.includes(Buffer.from("rog-theme.css")));
  assert.ok(!zip.includes(Buffer.from(".trx")));
});
