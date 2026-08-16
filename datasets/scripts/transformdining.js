#!/usr/bin/env node
/**
 * NYC Open Data "Dining Out NYC Locations" dataset (sidewalk/roadway café
 * licenses) -> CSV -> Clean -> Normalize -> JSON
 * Output conforms to the `DiningLocation` interface in ../types/dining.ts
 */

const fs = require("fs");
const path = require("path");
const { parseCsv, rowsToObjects, cleanText, parseWktPoint } = require("./lib/csv");

const RAW_CSV = path.join(__dirname, "..", "raw", "Dining_Out_NYC_Locations_20260816.csv");
const OUT_JSON = path.join(__dirname, "..", "data", "dining.json");

function normalizeRecord(raw, index) {
  const legalName = cleanText(raw["Business Legal Name"]);
  const assumedName = cleanText(raw["Assumed Name(s)"]);

  let latitude = raw["Latitude"] !== "" ? Number(raw["Latitude"]) : null;
  let longitude = raw["Longitude"] !== "" ? Number(raw["Longitude"]) : null;
  if (latitude == null || longitude == null || Number.isNaN(latitude) || Number.isNaN(longitude)) {
    const fromPoint = parseWktPoint(raw["Location"]);
    latitude = fromPoint.latitude;
    longitude = fromPoint.longitude;
  }

  return {
    id: `dining-${String(index + 1).padStart(5, "0")}`,
    legalName,
    name: assumedName || legalName,
    address: cleanText(raw["Street"]),
    city: cleanText(raw["City"]),
    borough: cleanText(raw["Borough"]),
    zip: cleanText(raw["Postcode"]),
    licenseType: cleanText(raw["License Type"]),
    licenseStatus: cleanText(raw["License Status"]),
    licenseIssueDate: cleanText(raw["License Issue Date"]),
    licenseExpirationDate: cleanText(raw["License Expiration Date"]),
    latitude,
    longitude,
  };
}

function run() {
  const csvText = fs.readFileSync(RAW_CSV, "utf8");
  const rows = parseCsv(csvText);
  const records = rowsToObjects(rows);

  const dining = records.map(normalizeRecord);

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(dining, null, 2) + "\n");

  console.log(`Parsed ${records.length} rows -> wrote ${dining.length} records to ${OUT_JSON}`);

  const missingName = dining.filter((d) => !d.name);
  const missingCoords = dining.filter((d) => d.latitude == null || d.longitude == null);
  if (missingName.length) console.warn(`WARNING: ${missingName.length} record(s) missing name`);
  if (missingCoords.length) console.warn(`WARNING: ${missingCoords.length} record(s) missing lat/lon`);
}

run();
