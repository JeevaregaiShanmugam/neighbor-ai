import dining from "@/data/dining.json";
import { Dining } from "@/types";
import { fuzzySearch } from "@/lib/search";

const diningData = dining as Dining[];

export function getAllDiningLocations(): Dining[] {
  return diningData;
}

export function getDiningLocationById(
  id: string
): Dining | undefined {
  return diningData.find(
    (restaurant) => restaurant.id === id
  );
}

export function searchDiningLocations(
  query: string
): Dining[] {
  return fuzzySearch(diningData, query, [
    "legalName",
    "name",
    "address",
    "borough",
    "licenseType",
  ]);
}

export function filterDiningByBorough(
  borough: string
): Dining[] {
  return diningData.filter(
    (restaurant) =>
      restaurant.borough.toLowerCase() === borough.toLowerCase()
  );
}