import restrooms from "@/data/restrooms.json";
import { Restroom } from "@/types";
import { fuzzySearch } from "@/lib/search";

const restroomData = restrooms as Restroom[];

export function getAllRestrooms(): Restroom[] {
  return restroomData;
}

export function getRestroomById(
  id: string
): Restroom | undefined {
  return restroomData.find(
    (restroom) => restroom.id === id
  );
}

export function searchRestrooms(
  query: string
): Restroom[] {
  return fuzzySearch(restroomData, query, [
    "name",
    "locationType",
    "operator",
    "hoursOfOperation",
    "accessibility",
    "notes",
  ]);
}

export function filterRestroomsByLocationType(
  locationType: string
): Restroom[] {
  return restroomData.filter(
    (restroom) =>
      restroom.locationType.toLowerCase() === locationType.toLowerCase()
  );
}