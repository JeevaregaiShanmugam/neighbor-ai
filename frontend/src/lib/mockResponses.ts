export type ResourceCard = {
  name: string;
  meta: string;
  distance: string;
  status: string;
  details: string[];
};

export const civicPrompts = [
  "📚 Find a nearby library",
  "🌳 Find a nearby park",
  "🍽 Find a restaurant",
  "🚻 Find a public restroom",
  "🥗 Find a healthy grocery store",
];