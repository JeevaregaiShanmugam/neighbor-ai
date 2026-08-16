#!/usr/bin/env node
/**
 * NYC Open Data "Library" dataset -> pipeline stage 1-3:
 *   CSV -> Clean -> Normalize -> JSON
 *
 * Output conforms to the `Library` interface in ../types/library.ts
 */

const fs = require("fs");
const path = require("path");

const RAW_CSV = path.join(__dirname, "..", "raw", "LIBRARY_20260816.csv");
const OUT_JSON = path.join(__dirname, "..", "data", "libraries.json");

// ---------------------------------------------------------------------------
// 1. Parse — minimal RFC4180 CSV parser (handles quoted fields with commas)
// ---------------------------------------------------------------------------
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (c === '"' && next === '"') {
        field += '"';
        i++;
      } else if (c === '"') {
        inQuotes = false;
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ",") {
        row.push(field);
        field = "";
      } else if (c === "\n" || c === "\r") {
        if (c === "\r" && next === "\n") i++;
        row.push(field);
        rows.push(row);
        row = [];
        field = "";
      } else {
        field += c;
      }
    }
  }
  // trailing field/row (no newline at EOF)
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.length > 1 || (r.length === 1 && r[0] !== ""));
}

// ---------------------------------------------------------------------------
// 2. Clean — strip HTML markup / stray whitespace out of raw text fields
// ---------------------------------------------------------------------------
function cleanText(value) {
  if (value == null) return "";
  return value
    .replace(/<br\s*\/?>/gi, " ") // drop <br> tags some NAME values contain
    .replace(/\s+/g, " ")
    .trim();
}

const BOROUGH_BY_CODE = {
  1: "Manhattan",
  2: "Bronx",
  3: "Brooklyn",
  4: "Queens",
  5: "Staten Island",
};

function parseGeomPoint(theGeom) {
  // Format: "POINT (-73.95353074430393 40.80297988196676)" -> [lon, lat]
  const match = /POINT\s*\(\s*(-?[\d.]+)\s+(-?[\d.]+)\s*\)/i.exec(theGeom || "");
  if (!match) return { latitude: null, longitude: null };
  const [, lonStr, latStr] = match;
  return { longitude: Number(lonStr), latitude: Number(latStr) };
}

// ---------------------------------------------------------------------------
// 3. Normalize — map cleaned raw columns to the target Library shape
// ---------------------------------------------------------------------------
function normalizeRecord(raw, index) {
  const name = cleanText(raw.NAME);
  const houseNum = cleanText(raw.HOUSENUM);
  const streetName = cleanText(raw.STREETNAME);
  const address = [houseNum, streetName].filter(Boolean).join(" ");
  const system = cleanText(raw.SYSTEM);
  const { latitude, longitude } = parseGeomPoint(raw.the_geom);
  const borough = BOROUGH_BY_CODE[Number(raw.BOROCODE)] || null;

  return {
    id: `${system.toLowerCase()}-${String(index + 1).padStart(3, "0")}`,
    name,
    address,
    city: cleanText(raw.CITY),
    zip: cleanText(raw.ZIP),
    borough,
    librarySystem: system,
    website: cleanText(raw.URL),
    latitude,
    longitude,
  };
}

// ---------------------------------------------------------------------------
// Pipeline entry point
// ---------------------------------------------------------------------------
function run() {
  const csvText = fs.readFileSync(RAW_CSV, "utf8");
  const rows = parseCsv(csvText);
  const header = rows[0];
  const dataRows = rows.slice(1);

  const libraries = dataRows.map((row, index) => {
    const raw = {};
    header.forEach((col, i) => {
      raw[col] = row[i];
    });
    return normalizeRecord(raw, index);
  });

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(libraries, null, 2) + "\n");

  console.log(`Parsed ${dataRows.length} rows -> wrote ${libraries.length} records to ${OUT_JSON}`);

  const missingCoords = libraries.filter((l) => l.latitude == null || l.longitude == null);
  const missingBorough = libraries.filter((l) => !l.borough);
  const missingAddress = libraries.filter((l) => !l.address);
  if (missingCoords.length) console.warn(`WARNING: ${missingCoords.length} record(s) missing lat/lon`);
  if (missingBorough.length) console.warn(`WARNING: ${missingBorough.length} record(s) missing borough`);
  if (missingAddress.length) console.warn(`WARNING: ${missingAddress.length} record(s) missing address:`, missingAddress.map((l) => l.id));
}

run();
