/**
 * Normalized NYC "Recognized Shop Healthy" store record.
 * Produced by scripts/transform-healthy-stores.js from the NYC Open Data
 * "Recognized Shop Healthy Stores" dataset.
 */
export interface HealthyStore {
  /** Stable synthetic identifier, e.g. "healthy-store-0001". Not present in source data. */
  id: string;

  /** Store name. */
  name: string;

  /** Street address. */
  address: string;

  /** Borough. */
  borough: string;

  /** 5-digit ZIP code. */
  zip: string;

  /** Year the store was awarded Shop Healthy recognition. */
  yearAwarded: number | null;

  /** Program wave/cohort number. */
  programWave: string;

  /** Latitude in decimal degrees (WGS84). */
  latitude: number | null;

  /** Longitude in decimal degrees (WGS84). */
  longitude: number | null;
}
