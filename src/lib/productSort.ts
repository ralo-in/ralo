const getProductPriority = (category: string | null) => {
  const normalizedCategory = category?.trim().toLowerCase() ?? "";

  if (normalizedCategory.includes("transplanter")) return 0;
  if (normalizedCategory.includes("drone")) return 1;
  return 2;
};

export const sortByProductPriority = <T extends { category: string | null }>(products: T[]) =>
  [...products].sort((a, b) => getProductPriority(a.category) - getProductPriority(b.category));