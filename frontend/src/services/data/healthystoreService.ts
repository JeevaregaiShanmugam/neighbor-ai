import healthyStores from "@/data/healthystores.json";
import { HealthyStore } from "@/types";
import { fuzzySearch } from "@/lib/search";

const healthyStoresData = healthyStores as HealthyStore[];

export function getAllHealthyStores(): HealthyStore[] {
  return healthyStoresData;
}

export function getHealthyStoreById(
  id: string
): HealthyStore | undefined {
  return healthyStoresData.find(
    (store) => store.id === id
  );
}

export function searchHealthyStores(
  query: string
): HealthyStore[] {
  return fuzzySearch(healthyStoresData, query, [
    "name",
    "address",
    "borough",
  ]);
}

export function filterHealthyStoresByBorough(
  borough: string
): HealthyStore[] {
  return healthyStoresData.filter(
    (store) =>
      store.borough.toLowerCase() === borough.toLowerCase()
  );
}