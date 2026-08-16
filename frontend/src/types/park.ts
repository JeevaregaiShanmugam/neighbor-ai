import type { Borough } from "./library";

/**
 * Normalized NYC parks property record.
 * Produced by scripts/transform-parks.js from the NYC Open Data
 * "Parks Properties" dataset.
 *
 * Note: the source dataset has no point coordinates, only a MULTIPOLYGON
 * boundary. `latitude`/`longitude` here are an approximate representative
 * point — the area-weighted centroid of the exterior ring of the property's
 * largest polygon — not an exact "center" for oddly-shaped or multi-part
 * properties. The full boundary geometry is intentionally not carried into
 * this normalized record (it can be very large); go back to the source CSV
 * if boundary-accurate mapping is needed later.
 */
export interface Park {
  /** Parks Department property identifier (GISPROPNUM), used as-is since it's already a stable key. */
  id: string;

  /** Public-facing property name (SIGNNAME, falling back to NAME311). */
  name: string;

  /** Street/cross-street address or description. */
  address: string;

  /** Borough name, decoded from the source's single-letter borough code. */
  borough: Borough;

  /** ZIP codes the property falls in — parks can span more than one. */
  zipCodes: string[];

  /** Property size in acres. */
  acres: number | null;

  /** Broad category, e.g. "Neighborhood Park", "Nature Area". */
  typeCategory: string;

  /** Finer-grained category, e.g. "Recreational Field/Courts". */
  subCategory: string;

  /** Owning/operating department. */
  department: string;

  /** Jurisdiction holder, when different from department. */
  jurisdiction: string;

  /** Whether the property is on the waterfront, when known. Null if not reported. */
  waterfront: boolean | null;

  /** Date the city acquired the property, as an ISO date (YYYY-MM-DD) when parseable. */
  acquisitionDate: string;

  /** Approximate representative latitude in decimal degrees (WGS84) — see interface note. */
  latitude: number | null;

  /** Approximate representative longitude in decimal degrees (WGS84) — see interface note. */
  longitude: number | null;
}
