#!/usr/bin/env node
/**
 * NYC Open Data "Parks Properties" dataset -> CSV -> Clean -> Normalize -> JSON
 * Output conforms to the `Park` interface in ../types/park.ts
 */

const fs = require("fs");
const path = require("path");
const { parseCsv, rowsToObjects, cleanText, toNumberOrNull, multiPolygonCentroid } = require("./lib/csv");

const RAW_CSV = path.join(__dirname, "..", "raw", "Parks_Properties_20260816.csv");
const OUT_JSON = path.join(__dirname, "..", "data", "parks.json");

const BOROUGH_BY_LETTER = {
  M: "Manhattan",
  X: "Bronx",
  B: "Brooklyn",
  Q: "Queens",
  R: "Staten Island",
};

const MONTHS = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

/** "1990 Apr 17 12:00:00 AM" -> "1990-04-17" (falls back to cleaned raw text). */
function normalizeAcquisitionDate(value) {
  const text = cleanText(value);
  const match = /^(\d{4})\s+([A-Za-z]{3})\s+(\d{1,2})\b/.exec(text);
  if (!match) return text;
  const [, year, monAbbrev, day] = match;
  const month = MONTHS[monAbbrev.toLowerCase()];
  if (!month) return text;
  return `${year}-${month}-${day.padStart(2, "0")}`;
}

function normalizeZipCodes(value) {
  return cleanText(value)
    .split(",")
    .map((z) => z.trim())
    .filter(Boolean);
}

function toTriBoolean(value) {
  const v = cleanText(value).toLowerCase();
  if (v === "true") return true;
  if (v === "false") return false;
  return null;
}

function normalizeRecord(raw, index) {
  const { latitude, longitude } = multiPolygonCentroid(raw["multipolygon"]);

  return {
    id: cleanText(raw["GISPROPNUM"]) || cleanText(raw["GlobalID"]) || `park-${String(index + 1).padStart(4, "0")}`,
    name: cleanText(raw["SIGNNAME"]) || cleanText(raw["NAME311"]),
    address: cleanText(raw["ADDRESS"]),
    borough: BOROUGH_BY_LETTER[cleanText(raw["BOROUGH"]).toUpperCase()] || null,
    zipCodes: normalizeZipCodes(raw["ZIPCODE"]),
    acres: toNumberOrNull(raw["ACRES"]),
    typeCategory: cleanText(raw["TYPECATEGORY"]),
    subCategory: cleanText(raw["SUBCATEGORY"]),
    department: cleanText(raw["DEPARTMENT"]),
    jurisdiction: cleanText(raw["JURISDICTION"]),
    waterfront: toTriBoolean(raw["WATERFRONT"]),
    acquisitionDate: normalizeAcquisitionDate(raw["ACQUISITIONDATE"]),
    latitude,
    longitude,
  };
}

function run() {
  const csvText = fs.readFileSync(RAW_CSV, "utf8");
  const rows = parseCsv(csvText);
  const records = rowsToObjects(rows);

  const parks = records.map(normalizeRecord);

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(parks, null, 2) + "\n");

  console.log(`Parsed ${records.length} rows -> wrote ${parks.length} records to ${OUT_JSON}`);

  const missingName = parks.filter((p) => !p.name);
  const missingCoords = parks.filter((p) => p.latitude == null || p.longitude == null);
  const missingBorough = parks.filter((p) => !p.borough);
  if (missingName.length) console.warn(`WARNING: ${missingName.length} record(s) missing name`);
  if (missingCoords.length) console.warn(`WARNING: ${missingCoords.length} record(s) missing lat/lon`);
  if (missingBorough.length) console.warn(`WARNING: ${missingBorough.length} record(s) missing borough`);
}

run();
