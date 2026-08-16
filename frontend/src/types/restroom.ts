/**
 * Normalized NYC public restroom record.
 * Produced by scripts/transform-restrooms.js from the NYC Open Data
 * "Public Restrooms" dataset.
 */
export interface Restroom {
  /** Stable synthetic identifier, e.g. "restroom-0001". Not present in source data. */
  id: string;

  /** Facility name. */
  name: string;

  /** Kind of site the restroom is located at (e.g. "Park", "Recreation Center"). */
  locationType: string;

  /** Agency/organization operating the facility. */
  operator: string;

  /** Operating status as reported (e.g. "Operational", "Not Operational"). */
  status: string;

  /** Whether the restroom is currently open, when known. Null if not reported. */
  open: boolean | null;

  /** Free-text hours of operation, when reported. */
  hoursOfOperation: string;

  /** Accessibility rating (e.g. "Fully Accessible", "Partially Accessible"). */
  accessibility: string;

  /** Type of restroom facility (e.g. "Multi-Stall W/M Restrooms"). */
  restroomType: string;

  /** Whether baby-changing stations are available, when known. Null if not reported. */
  hasChangingStations: boolean | null;

  /** Any additional free-text notes from the source. */
  notes: string;

  /** Facility website, when available. */
  website: string;

  /** Latitude in decimal degrees (WGS84), when available. */
  latitude: number | null;

  /** Longitude in decimal degrees (WGS84), when available. */
  longitude: number | null;
}
