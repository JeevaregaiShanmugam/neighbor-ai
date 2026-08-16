import libraries from "@/data/libraries.json";
import { Library } from "@/types";
import { fuzzySearch } from "@/lib/search";

const libraryData = libraries as Library[];

export function getAllLibraries(): Library[] {
  return libraryData;
}

export function getLibraryById(id: string): Library | undefined {
  return libraryData.find((library) => library.id === id);
}

export function searchLibraries(query: string): Library[] {
  return fuzzySearch(libraryData, query, [
    "name",
    "address",
    "borough",
    "city",
    "librarySystem",
  ]);
}

export function filterLibrariesByBorough(
  borough: string
): Library[] {
  return libraryData.filter(
    (library) =>
      library.borough.toLowerCase() === borough.toLowerCase()
  );
}