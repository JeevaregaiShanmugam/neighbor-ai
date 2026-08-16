#!/usr/bin/env node
/**
 * NYC Open Data "Recognized Shop Healthy Stores" dataset -> CSV -> Clean -> Normalize -> JSON
 * Output conforms to the `HealthyStore` interface in ../types/healthy-store.ts
 */

const fs = require("fs");
const path = require("path");
const { parseCsv, rowsToObjects, cleanText, toNumberOrNull } = require("./lib/csv");

const RAW_CSV = path.join(__dirname, "..", "raw", "Recognized_Shop_Healthy_Stores_20260816.csv");
const OUT_JSON = path.join(__dirname, "..", "data", "healthy-stores.json");

function normalizeRecord(raw, index) {
  const latitude = raw["Latitude"] !== "" ? Number(raw["Latitude"]) : null;
  const longitude = raw["Longitude"] !== "" ? Number(raw["Longitude"]) : null;

  return {
    id: `healthy-store-${String(index + 1).padStart(4, "0")}`,
    name: cleanText(raw["Store Name"]),
    address: cleanText(raw["Street Address"]),
    borough: cleanText(raw["Borough"]),
    zip: cleanText(raw["Zip Code"]),
    yearAwarded: toNumberOrNull(raw["Year Awarded"]),
    programWave: cleanText(raw["Program Wave"]),
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
  };
}

function run() {
  const csvText = fs.readFileSync(RAW_CSV, "utf8");
  const rows = parseCsv(csvText);
  const records = rowsToObjects(rows);

  const stores = records.map(normalizeRecord);

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(stores, null, 2) + "\n");

  console.log(`Parsed ${records.length} rows -> wrote ${stores.length} records to ${OUT_JSON}`);

  const missingName = stores.filter((s) => !s.name);
  const missingCoords = stores.filter((s) => s.latitude == null || s.longitude == null);
  if (missingName.length) console.warn(`WARNING: ${missingName.length} record(s) missing name`);
  if (missingCoords.length) console.warn(`WARNING: ${missingCoords.length} record(s) missing lat/lon`);
}

run();
