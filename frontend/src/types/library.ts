/**
 * Normalized NYC public library record.
 * Produced by scripts/transform-libraries.js from the NYC Open Data
 * "Library" dataset (raw the_geom / NAME / STREETNAME / HOUSENUM / CITY /
 * ZIP / URL / SYSTEM / BOROCODE columns).
 */
export interface Library {
  /** Stable synthetic identifier, e.g. "nypl-001". Not present in source data. */
  id: string;

  /** Branch name (HTML markup stripped, e.g. "<br>" tags removed). */
  name: string;

  /** Street address, built from HOUSENUM + STREETNAME (HOUSENUM may be absent). */
  address: string;

  /** City / neighborhood as given in the source CITY column. */
  city: string;

  /** 5-digit ZIP code. */
  zip: string;

  /** Borough name, derived from BOROCODE (1-5). */
  borough: Borough;

  /** Owning library system. */
  librarySystem: LibrarySystem;

  /** Branch website URL. */
  website: string;

  /** Latitude in decimal degrees (WGS84), parsed from the_geom. */
  latitude: number;

  /** Longitude in decimal degrees (WGS84), parsed from the_geom. */
  longitude: number;
}

export type Borough =
  | "Manhattan"
  | "Bronx"
  | "Brooklyn"
  | "Queens"
  | "Staten Island";

export type LibrarySystem = "NYPL" | "BPL" | "QPL";
