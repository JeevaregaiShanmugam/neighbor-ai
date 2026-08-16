const stopWords = [
  "find",
  "show",
  "me",
  "near",
  "nearby",
  "please",
  "a",
  "an",
  "the",
  "in",
  "at",
  "around",
  "looking",
  "for",
  "need",
  "want",
];

const datasetWords = [
  "library",
  "libraries",
  "park",
  "parks",
  "restaurant",
  "restaurants",
  "food",
  "healthy",
  "store",
  "stores",
  "restroom",
  "restrooms",
  "toilet",
  "bathroom",
];

export function extractSearchQuery(message: string): string {
  return message
    .toLowerCase()
    .split(/\s+/)
    .filter(
      (word) =>
        !stopWords.includes(word) &&
        !datasetWords.includes(word)
    )
    .join(" ")
    .trim();
}