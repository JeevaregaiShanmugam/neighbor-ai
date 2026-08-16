import parks from "@/data/parks.json";
import { Park } from "@/types";
import { fuzzySearch } from "@/lib/search";

const parksData = parks as Park[];

export function getAllParks(): Park[] {
  return parksData;
}

export function getParkById(id: string): Park | undefined {
  return parksData.find((park) => park.id === id);
}

export function searchParks(query: string): Park[] {
  return fuzzySearch(parksData, query, [
    "name",
    "address",
    "borough",
  ]);
}

export function filterParksByBorough(
  borough: string
): Park[] {
  return parksData.filter(
    (park) =>
      park.borough.toLowerCase() === borough.toLowerCase()
  );
}