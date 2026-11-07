export const WILDCARD = "___@_@___";

export const toWildcard = (val?: string) => {
  const value = val?.trim();
  return !value || value === "Tất cả" ? WILDCARD : value;
};
