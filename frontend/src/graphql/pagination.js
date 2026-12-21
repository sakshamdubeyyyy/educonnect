export function pagePagination(keyArgs) {
  return {
    keyArgs,

    merge(existing, incoming, { args }) {
      const offset = args?.offset ?? 0;

      const items =
        offset === 0 ? [] : existing?.items ? existing.items.slice() : [];

      incoming.items.forEach((item, index) => {
        items[offset + index] = item;
      });

      return {
        ...incoming,
        items,
        hasMore: incoming.hasMore,
      };
    },
  };
}
