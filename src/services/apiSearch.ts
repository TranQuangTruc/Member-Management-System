import { toWildcard, WILDCARD } from "../types/api";
import { handleApiError, withSignal } from "./apiHelper";
import { SearchService } from "./generated";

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
  // Tìm kiếm dữ liệu nâng cao qua SearchService
  try {
    const promise = SearchService.getApiSearch(
      memberType,
      toWildcard(field),
      toWildcard(market),
      toWildcard(targetCustomer),
      toWildcard(size),
      pageNumber,
      pageSize,
      searchText?.trim() || WILDCARD
    );
    return await withSignal(promise, signal);
  } catch (error) {
    return handleApiError(error, "Tìm kiếm thất bại");
  }
};

export const searchCount = async ({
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
  try {
    const promise = SearchService.getApiSearchCount(
      memberType,
      toWildcard(field),
      toWildcard(market),
      toWildcard(targetCustomer),
      toWildcard(size),
      String(pageNumber),
      String(pageSize),
      searchText?.trim() || WILDCARD
    );
    const data = await withSignal(promise, signal);
    return typeof data === "number" ? data : data?.count ?? 0;
  } catch (error) {
    return handleApiError(error, "Tìm kiếm thất bại");
  }
};
