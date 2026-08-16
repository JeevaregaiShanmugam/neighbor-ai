export type DatasetIntent =
  | "library"
  | "park"
  | "restaurant"
  | "healthyStore"
  | "restroom";

export function detectIntent(message: string): DatasetIntent | null {
  const input = message.toLowerCase();

  if (

input.includes("library") ||

input.includes("study") ||

input.includes("books") ||

input.includes("reading") ||

input.includes("wifi")

)

return "library";

  if (input.includes("park")) return "park";

  if (
    input.includes("restaurant") ||
    input.includes("food") ||
    input.includes("eat") ||
    input.includes("cafe")
  )
    return "restaurant";

  if (
    input.includes("healthy") ||
    input.includes("grocery") ||
    input.includes("store")
  )
    return "healthyStore";

  if (
    input.includes("restroom") ||
    input.includes("toilet") ||
    input.includes("bathroom")
  )
    return "restroom";

  return null;
}