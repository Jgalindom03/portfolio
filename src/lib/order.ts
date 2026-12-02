export function sortByOrder<T extends { id: string; order: number }>(
  items: T[],
  collection: string,
): T[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  sorted.forEach((item, index) => {
    const previous = sorted[index - 1];
    if (previous && previous.order === item.order) {
      throw new Error(`Duplicate order ${item.order} in ${collection}: ${previous.id}, ${item.id}`);
    }
  });
  return sorted;
}
