import { renderHook, act } from "@testing-library/react";
import { useTableParams } from "../useTableParams";

jest.mock("react-router-dom", () => {
  const react = require("react");
  return {
    useSearchParams: () => {
      const [params, setParams] = react.useState(new URLSearchParams());
      const updateParams = react.useCallback((updater: any) => {
        setParams((prev: any) => {
          return typeof updater === "function"
            ? updater(prev)
            : new URLSearchParams(updater);
        });
      }, []);
      return [params, updateParams];
    },
  };
});

describe("useTableParams", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // Kiểm tra hook khởi tạo với giá trị mặc định.
  test("initializes with default values", () => {
    const { result } = renderHook(() => useTableParams());

    expect(result.current.page).toBe(1);
    expect(result.current.search).toBe("");
    expect(result.current.searchInput).toBe("");
  });

  // Kiểm tra gõ tìm kiếm và tự động cập nhật sau debounce delay 400ms.
  test("updates search in URL after debounce delay", () => {
    const { result } = renderHook(() => useTableParams());

    act(() => {
      result.current.setSearchInput("Alta");
    });

    expect(result.current.searchInput).toBe("Alta");
    expect(result.current.search).toBe("");

    act(() => {
      jest.advanceTimersByTime(400);
    });

    expect(result.current.search).toBe("Alta");
  });

  // Kiểm tra gõ liên tục quá 3 giây (3000ms) sẽ tự động kích hoạt tìm kiếm dù chưa dừng tay.
  test("triggers search automatically when continuously typing for 3000ms via maxWait", () => {
    const { result } = renderHook(() => useTableParams());

    act(() => {
      result.current.setSearchInput("start");
    });

    // Gõ liên tục mỗi 250ms (nhỏ hơn debounce 400ms) trong 11 bước (tổng 2750ms).
    for (let i = 1; i <= 11; i++) {
      act(() => {
        jest.advanceTimersByTime(250);
        result.current.setSearchInput(`typing_${i}`);
      });
    }

    // Chưa đạt mốc 3000ms và không dừng tay quá 400ms nên chưa gửi tìm kiếm.
    expect(result.current.search).toBe("");

    // Tiến thêm 250ms để đạt đúng mốc 3000ms.
    act(() => {
      jest.advanceTimersByTime(250);
    });

    // Đúng mốc 3000ms, maxWait kích hoạt tìm kiếm với giá trị mới nhất trước đó ("typing_11").
    expect(result.current.search).toBe("typing_11");
  });

  // Kiểm tra flushSearch kích hoạt tìm kiếm ngay lập tức mà không cần đợi timer.
  test("flushSearch updates search immediately without waiting", () => {
    const { result } = renderHook(() => useTableParams());

    act(() => {
      result.current.setSearchInput("Instant");
      result.current.flushSearch();
    });

    expect(result.current.search).toBe("Instant");
  });

  // Kiểm tra cập nhật bộ lọc và số trang.
  test("updates filters and page correctly", () => {
    const { result } = renderHook(() =>
      useTableParams({
        defaultFilters: { category: "" },
      }),
    );

    act(() => {
      result.current.setFilter("category", "VIP");
      result.current.setPage(2);
    });

    expect(result.current.filters.category).toBe("VIP");
    expect(result.current.page).toBe(2);
  });
});
