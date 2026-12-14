import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const extensionDir = path.join(here, "extension");
const distDir = path.join(here, "dist");
const output = path.join(distDir, "tx-rog-theme-extension.zip");

fs.mkdirSync(distDir, { recursive: true });

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) {
      crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function dosDateTime(date) {
  const dosTime = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
  const dosDate = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { dosTime, dosDate };
}

function u16(value) { const b = Buffer.alloc(2); b.writeUInt16LE(value, 0); return b; }
function u32(value) { const b = Buffer.alloc(4); b.writeUInt32LE(value >>> 0, 0); return b; }

function buildZip(directory) {
  const entries = fs.readdirSync(directory).sort()
    .filter((name) => fs.statSync(path.join(directory, name)).isFile())
    .map((name) => {
      const data = fs.readFileSync(path.join(directory, name));
      return { name, data, crc: crc32(data), size: data.length };
    });

  const { dosTime, dosDate } = dosDateTime(new Date());
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const name = Buffer.from(entry.name, "utf8");
    const localHeader = Buffer.concat([
      u32(0x04034b50),
      u16(20), u16(0), u16(0), u16(dosTime), u16(dosDate),
      u32(entry.crc), u32(entry.size), u32(entry.size),
      u16(name.length), u16(0), name
    ]);
    localParts.push(localHeader, entry.data);

    const centralHeader = Buffer.concat([
      u32(0x02014b50),
      u16(20), u16(20), u16(0), u16(0),
      u16(dosTime), u16(dosDate),
      u32(entry.crc), u32(entry.size), u32(entry.size),
      u16(name.length), u16(0), u16(0), u16(0), u16(0),
      u32(0), u32(offset), name
    ]);
    centralParts.push(centralHeader);
    offset += localHeader.length + entry.data.length;
  }

  const central = Buffer.concat(centralParts);
  const end = Buffer.concat([
    u32(0x06054b50),
    u16(0), u16(0),
    u16(entries.length), u16(entries.length),
    u32(central.length), u32(offset),
    u16(0)
  ]);

  fs.writeFileSync(output, Buffer.concat([...localParts, central, end]));
  return entries;
}

const entries = buildZip(extensionDir);
console.log(output);
console.log(entries.map((entry) => entry.name).join("\n"));
