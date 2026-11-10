import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export const useTablePagination = (defaultPage = 1, paramKey = "page") => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = useMemo(() => {
    const raw = Number(searchParams.get(paramKey));
    return Math.max(1, Number.isInteger(raw) && raw > 0 ? raw : defaultPage);
  }, [searchParams, paramKey, defaultPage]);

  const setPage = useCallback(
    (updater: number | ((prev: number) => number)) => {
      setSearchParams(
        (prev) => {
          const current = Math.max(
            1,
            Number(prev.get(paramKey)) || defaultPage
          );
          const nextVal =
            typeof updater === "function" ? updater(current) : updater;
          const next = new URLSearchParams(prev);
          if (nextVal <= 1) {
            next.delete(paramKey);
          } else {
            next.set(paramKey, String(nextVal));
          }
          return next;
        },
        { replace: true }
      );
    },
    [paramKey, defaultPage, setSearchParams]
  );

  return { page, setPage };
};

export default useTablePagination;

