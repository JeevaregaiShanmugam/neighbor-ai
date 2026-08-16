export function fuzzySearch<T>(
  data: T[],
  query: string,
  fields: (keyof T)[]
): T[] {
  const search = query.toLowerCase();

  return data.filter((item) =>
    fields.some((field) => {
      const value = item[field];

      if (typeof value !== "string") {
        return false;
      }

      return value.toLowerCase().includes(search);
    })
  );
}
