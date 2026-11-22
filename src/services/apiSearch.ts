import { toWildcard, WILDCARD } from "../types/api";

interface SearchProps {
  pageNumber?: number;
  pageSize?: number;
  memberType?: number;
  field?: string;
  market?: string;
  targetCustomer?: string;
  size?: string;
  searchText?: string;
  signal?: AbortSignal;
}

export const search = async ({
  pageNumber = 1,
  pageSize = 6,
  memberType = 0,
  field,
  market,
  targetCustomer,
  size,
  searchText,
  signal,
}: SearchProps = {}) => {
  const [f, m, t, sz] = [field, market, targetCustomer, size].map(toWildcard);
  const s = searchText?.trim() || WILDCARD;
  const res = await fetch(
    `/api/Search/${memberType}/${f}/${m}/${t}/${sz}/${pageNumber}/${pageSize}?searchText=${s}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    },
  );
  if (!res.ok) {
    throw new Error("Tìm kiếm thất bại");
  }
  return await res.json();
};
