/**
 * Normalized NYC "Dining Out NYC" (sidewalk/roadway café license) record.
 * Produced by scripts/transform-dining.js from the NYC Open Data
 * "Dining Out NYC Locations" dataset.
 */
export interface DiningLocation {
  /** Stable synthetic identifier, e.g. "dining-00001". Not present in source data. */
  id: string;

  /** Registered legal business name. */
  legalName: string;

  /** Doing-business-as / storefront name, when different from the legal name. */
  name: string;

  /** Street address. */
  address: string;

  /** City as given in the source data. */
  city: string;

  /** Borough. */
  borough: string;

  /** 5-digit ZIP / postcode. */
  zip: string;

  /** License type (e.g. "Sidewalk", "Roadway"). */
  licenseType: string;

  /** Current license status (e.g. "Issued"). */
  licenseStatus: string;

  /** License issue date/time, as reported by the source. */
  licenseIssueDate: string;

  /** License expiration date/time, as reported by the source. */
  licenseExpirationDate: string;

  /** Latitude in decimal degrees (WGS84), when available. */
  latitude: number | null;

  /** Longitude in decimal degrees (WGS84), when available. */
  longitude: number | null;
}

export type Dining = DiningLocation;
