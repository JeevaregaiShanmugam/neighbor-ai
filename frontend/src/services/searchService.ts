import { detectIntent } from "@/lib/intent";
import { extractSearchQuery } from "@/lib/queryParser";
import {
  searchLibraries,
  searchParks,
  searchDiningLocations,
  searchHealthyStores,
  searchRestrooms,
} from "@/services/data";

export interface SearchResult {
  dataset:
    | "library"
    | "park"
    | "restaurant"
    | "healthyStore"
    | "restroom"
    | "unknown";
  results: any[];
  message: string;
}

export async function searchService(
  userMessage: string
): Promise<SearchResult> {
  const intent = detectIntent(userMessage);

  switch (intent) {
    case "library": {
      const query = extractSearchQuery(userMessage);

        const results = searchLibraries(query);

      return {
        dataset: "library",
        results,
        message:
          results.length > 0
            ? `Found ${results.length} library result(s).`
            : "No libraries found.",
      };
    }

    case "park": {
    const query = extractSearchQuery(userMessage);
      const results = searchParks(query);

      return {
        dataset: "park",
        results,
        message:
          results.length > 0
            ? `Found ${results.length} park(s).`
            : "No parks found.",
      };
    }

    case "restaurant": {
       const query = extractSearchQuery(userMessage);
      const results = searchDiningLocations(query);

      return {
        dataset: "restaurant",
        results,
        message:
          results.length > 0
            ? `Found ${results.length} dining location(s).`
            : "No restaurants found.",
      };
    }

    case "healthyStore": {
        const query = extractSearchQuery(userMessage);
      const results = searchHealthyStores(query);

      return {
        dataset: "healthyStore",
        results,
        message:
          results.length > 0
            ? `Found ${results.length} healthy store(s).`
            : "No healthy stores found.",
      };
    }

    case "restroom": {
        const query = extractSearchQuery(userMessage);
      const results = searchRestrooms(query);

      return {
        dataset: "restroom",
        results,
        message:
          results.length > 0
            ? `Found ${results.length} public restroom(s).`
            : "No public restrooms found.",
      };
    }

    default:
      return {
        dataset: "unknown",
        results: [],
        message:
          "I'm not sure what you're looking for yet. Try asking about libraries, parks, restaurants, healthy stores, or public restrooms.",
      };
  }
}