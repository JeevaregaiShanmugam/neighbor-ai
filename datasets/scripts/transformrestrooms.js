#!/usr/bin/env node
/**
 * NYC Open Data "Public Restrooms" dataset -> CSV -> Clean -> Normalize -> JSON
 * Output conforms to the `Restroom` interface in ../types/restroom.ts
 */

const fs = require("fs");
const path = require("path");
const { parseCsv, rowsToObjects, cleanText, toBooleanFromYesNo, parseWktPoint } = require("./lib/csv");

const RAW_CSV = path.join(__dirname, "..", "raw", "Public_Restrooms_20260816.csv");
const OUT_JSON = path.join(__dirname, "..", "data", "restrooms.json");

function normalizeRecord(raw, index) {
  // Prefer the explicit Latitude/Longitude columns; fall back to the
  // Location POINT string if either is missing.
  let latitude = raw["Latitude"] !== "" ? Number(raw["Latitude"]) : null;
  let longitude = raw["Longitude"] !== "" ? Number(raw["Longitude"]) : null;
  if (latitude == null || longitude == null || Number.isNaN(latitude) || Number.isNaN(longitude)) {
    const fromPoint = parseWktPoint(raw["Location"]);
    latitude = fromPoint.latitude;
    longitude = fromPoint.longitude;
  }

  return {
    id: `restroom-${String(index + 1).padStart(4, "0")}`,
    name: cleanText(raw["Facility Name"]),
    locationType: cleanText(raw["Location Type"]),
    operator: cleanText(raw["Operator"]),
    status: cleanText(raw["Status"]),
    open: toBooleanFromYesNo(raw["Open"]),
    hoursOfOperation: cleanText(raw["Hours of Operation"]),
    accessibility: cleanText(raw["Accessibility"]),
    restroomType: cleanText(raw["Restroom Type"]),
    hasChangingStations: toBooleanFromYesNo(raw["Changing Stations"]),
    notes: cleanText(raw["Additional Notes"]),
    website: cleanText(raw["Website"]),
    latitude,
    longitude,
  };
}

function run() {
  const csvText = fs.readFileSync(RAW_CSV, "utf8");
  const rows = parseCsv(csvText);
  const records = rowsToObjects(rows);

  const restrooms = records.map(normalizeRecord);

  fs.mkdirSync(path.dirname(OUT_JSON), { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(restrooms, null, 2) + "\n");

  console.log(`Parsed ${records.length} rows -> wrote ${restrooms.length} records to ${OUT_JSON}`);

  const missingName = restrooms.filter((r) => !r.name);
  const missingCoords = restrooms.filter((r) => r.latitude == null || r.longitude == null);
  if (missingName.length) console.warn(`WARNING: ${missingName.length} record(s) missing name`);
  if (missingCoords.length) console.warn(`WARNING: ${missingCoords.length} record(s) missing lat/lon`);
}

run();
