import { useEffect } from "react";
import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { AuthProvider, useAuth } from "../AuthContext";
import authApi from "../../services/apiAuth";
import { usePermission } from "../../hooks/usePermission";
import { clearCategoryCache, fetchCategoryWithCache, getCachedCategoryData } from "../../services/categoryCache";
import type { CurrentUser, LoginApiResponse, VerifyAuthResponse } from "../../types/auth";

jest.mock("../../services/apiAuth", () => ({
  ...jest.requireActual("../../services/apiAuth"),
  __esModule: true,
  default: jest.fn(),
}));
const verify = authApi as jest.MockedFunction<typeof authApi>;
const savedUser: CurrentUser = { fullName: "Nguyễn An", username: "an@example.test", roleName: "Quản trị", avatar: "/avatars/an.png", permisions: ["9.1", "9.3"] };
const loginData: LoginApiResponse = { token: "unit-new-session", fullName: "Trần Bình", username: "binh@example.test", roleName: "Chỉ xem", avatar: null, permisions: ["2.1"] };
const originalSetItem = Storage.prototype.setItem;

// Lưu fixture vào storage thật của JSDOM, không giả lập cách chọn storage của source.
function seedSession(storage: Storage = localStorage, token = "unit-old-session", user: unknown = savedUser) {
  storage.setItem("accessToken", token);
  storage.setItem("currentUser", JSON.stringify(user));
}

function renderAuth() {
  return renderHook(() => useAuth(), { wrapper: AuthProvider });
}

// Điều khiển thứ tự response; promise không tự bỏ kết quả khi signal bị hủy.
function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => { resolve = resolvePromise; reject = rejectPromise; });
  return { promise, resolve, reject };
}

// Mô phỏng quota chỉ ở cache user; token vẫn có thể lưu bình thường.
function failUserWrites() {
  return jest.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
    if (key === "currentUser") throw new DOMException("Storage quota", "QuotaExceededError");
    originalSetItem.call(this, key, value);
  });
}

describe("AuthContext — xác thực, storage và phân quyền", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    clearCategoryCache();
    verify.mockResolvedValue({ valid: true, fullName: "Tên từ máy chủ", permisions: ["9.1"] });
    jest.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
    clearCategoryCache();
  });

  test("useAuth ngoài Provider báo lỗi rõ ràng", () => {
    expect(() => renderHook(() => useAuth())).toThrow(/AuthProvider/);
  });

  test("không có token không xác thực bằng user cache còn sót lại", () => {
    localStorage.setItem("currentUser", JSON.stringify(savedUser));
    const { result } = renderAuth();
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(localStorage.getItem("currentUser")).toBeNull();
    expect(verify).not.toHaveBeenCalled();
  });

  test("có token phải chờ verify, chưa cấp quyền từ cache trong lúc chờ", async () => {
    seedSession();
    const response = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(response.promise);
    const { result } = renderHook(() => ({ auth: useAuth(), permissions: usePermission() }), { wrapper: AuthProvider });
    expect(result.current.auth.isLoading).toBe(true);
    expect(result.current.auth.isAuthenticated).toBe(false);
    expect(result.current.permissions.hasPermission("9.3")).toBe(false);
    await act(async () => response.resolve({ valid: true, permisions: ["9.1"] }));
    expect(result.current.auth.isLoading).toBe(false);
    expect(result.current.permissions.hasPermission("9.1")).toBe(true);
    expect(result.current.permissions.hasPermission("9.3")).toBe(false);
  });

  test.each(["local", "session"])("verify cập nhật quyền thật vào đúng %s storage, không giữ quyền đã bị thu hồi", async (kind) => {
    const storage = kind === "local" ? localStorage : sessionStorage;
    const otherStorage = kind === "local" ? sessionStorage : localStorage;
    seedSession(storage);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual({ ...savedUser, fullName: "Tên từ máy chủ", permisions: ["9.1"] });
    expect(JSON.parse(storage.getItem("currentUser")!)).toEqual({ ...savedUser, fullName: "Tên từ máy chủ", permisions: ["9.1"] });
    expect(otherStorage.getItem("currentUser")).toBeNull();
    expect(verify).toHaveBeenCalledWith(expect.any(AbortSignal));
  });

  test("permissions rỗng từ server phải thu hồi toàn bộ quyền cache, vẫn cho đăng nhập tài khoản chưa có quyền", async () => {
    seedSession();
    verify.mockResolvedValueOnce({ valid: true, permisions: [] });
    const { result } = renderHook(() => ({ auth: useAuth(), permissions: usePermission() }), { wrapper: AuthProvider });
    await waitFor(() => expect(result.current.auth.isLoading).toBe(false));
    expect(result.current.auth.isAuthenticated).toBe(true);
    expect(result.current.auth.user?.permisions).toEqual([]);
    expect(result.current.permissions.hasPermission("9.1")).toBe(false);
  });

  test("avatar null từ API xóa avatar cũ, không tự fallback lại ảnh cache", async () => {
    seedSession();
    verify.mockResolvedValueOnce({ valid: true, avatar: null, permisions: [] });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user?.avatar).toBeNull();
    expect(JSON.parse(localStorage.getItem("currentUser")!).avatar).toBeNull();
  });

  test("verify có quyền nhưng không có cache dùng tên mặc định, không bịa thông tin cá nhân", async () => {
    localStorage.setItem("accessToken", "unit-token");
    verify.mockResolvedValueOnce({ valid: true, permisions: ["9.1"] });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toMatchObject({ fullName: "Người dùng", permisions: ["9.1"] });
    expect(result.current.user?.username).toBeUndefined();
  });

  test("verify không hợp lệ xóa cả hai phiên và không xác thực", async () => {
    seedSession();
    seedSession(sessionStorage, "unit-other-session");
    verify.mockResolvedValueOnce(null);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(sessionStorage.getItem("accessToken")).toBeNull();
    expect(localStorage.getItem("currentUser")).toBeNull();
    expect(sessionStorage.getItem("currentUser")).toBeNull();
  });

  test("verify chỉ trả valid giữ fallback cache hợp lệ của đúng phiên", async () => {
    seedSession(sessionStorage);
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual(savedUser);
    expect(result.current.isAuthenticated).toBe(true);
  });

  test.each([new TypeError("Failed to fetch"), new Error("HTTP 503"), new DOMException("Timeout", "TimeoutError")])("lỗi tạm thời %p giữ fallback cache hợp lệ theo luồng hiện có", async (error) => {
    seedSession();
    verify.mockRejectedValueOnce(error);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toEqual(savedUser);
    expect(localStorage.getItem("accessToken")).toBe("unit-old-session");
  });

  test("không có user cache khi verify không trả profile thì không tự tạo phiên", async () => {
    localStorage.setItem("accessToken", "unit-token");
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test("token ở sessionStorage không được dùng user cũ ở localStorage", async () => {
    seedSession(sessionStorage, "unit-session-token", { ...savedUser, username: "session@example.test", permisions: ["2.1"] });
    localStorage.setItem("currentUser", JSON.stringify(savedUser));
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user?.username).toBe("session@example.test");
    expect(result.current.user?.permisions).toEqual(["2.1"]);
  });

  test("token ở localStorage nhưng thiếu user tương ứng không lấy nhầm user của sessionStorage", async () => {
    localStorage.setItem("accessToken", "unit-local-token");
    seedSession(sessionStorage, "unit-session-token");
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  test("metadata thiếu trong verify chỉ fallback từ storage chứa token đang dùng", async () => {
    seedSession(sessionStorage, "unit-session-token", { ...savedUser, fullName: "Đúng người", username: "session@example.test" });
    localStorage.setItem("currentUser", JSON.stringify(savedUser));
    verify.mockResolvedValueOnce({ valid: true, permisions: ["2.1"] });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user?.fullName).toBe("Đúng người");
    expect(result.current.user?.username).toBe("session@example.test");
  });

  test("JSON cache hỏng không làm crash và không được xác thực", async () => {
    localStorage.setItem("accessToken", "unit-token");
    localStorage.setItem("currentUser", "{broken");
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test.each([
    { label: "null", value: null }, { label: "boolean", value: true }, { label: "number", value: 7 },
    { label: "string", value: "admin" }, { label: "array", value: [] }, { label: "object rỗng", value: {} },
    { label: "tên sai kiểu", value: { ...savedUser, fullName: 123 } },
    { label: "quyền dạng chuỗi", value: { ...savedUser, permisions: "9.1" } },
    { label: "quyền có phần tử sai kiểu", value: { ...savedUser, permisions: ["9.1", null] } },
    { label: "username sai kiểu", value: { ...savedUser, username: {} } },
    { label: "roleName sai kiểu", value: { ...savedUser, roleName: {} } },
    { label: "avatar sai kiểu", value: { ...savedUser, avatar: 123 } },
  ])("cache là JSON hợp lệ nhưng $label không được trở thành user đã xác thực", async ({ value }) => {
    seedSession(localStorage, "unit-token", value);
    verify.mockResolvedValueOnce({ valid: true });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test.each(["9.1", {}, ["9.1", 123]])("verify trả quyền sai dạng %p không được giữ quyền admin cũ", async (permisions) => {
    seedSession();
    verify.mockResolvedValueOnce({ valid: true, permisions } as unknown as VerifyAuthResponse);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
  });

  test.each([true, false])("login lưu đúng storage theo remember=%p và xóa phiên ở storage còn lại", async (remember) => {
    const { result } = renderAuth();
    localStorage.setItem("currentUser", "stale");
    sessionStorage.setItem("currentUser", "stale");
    act(() => result.current.login(loginData, remember));
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;
    expect(storage.getItem("accessToken")).toBe("unit-new-session");
    expect(JSON.parse(storage.getItem("currentUser")!)).toEqual({ fullName: "Trần Bình", username: "binh@example.test", roleName: "Chỉ xem", avatar: null, permisions: ["2.1"] });
    expect(otherStorage.getItem("accessToken")).toBeNull();
    expect(otherStorage.getItem("currentUser")).toBeNull();
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isLoading).toBe(false);
    expect(verify).not.toHaveBeenCalled();
  });

  test("login mặc định remember=true; thông tin thiếu dùng mặc định, không tự gán quyền", () => {
    const { result } = renderAuth();
    act(() => result.current.login({ token: "unit-token", fullName: "", permisions: [] }));
    expect(result.current.user).toEqual({ fullName: "Người dùng", permisions: [] });
    expect(localStorage.getItem("accessToken")).toBe("unit-token");
    expect(sessionStorage.getItem("accessToken")).toBeNull();
  });

  test.each([undefined, null, "9.1", { "9.1": true }, ["9.1", 123]])("login không đưa quyền sai dạng %p vào Context/cache", (permisions) => {
    const { result } = renderAuth();
    act(() => result.current.login({ ...loginData, permisions } as unknown as LoginApiResponse));
    expect(result.current.user?.permisions).toEqual([]);
    expect(JSON.parse(localStorage.getItem("currentUser")!).permisions).toEqual([]);
  });

  test.each(["", "   ", undefined, null, 123])("login không được tạo phiên khi token=%p", (token) => {
    const { result } = renderAuth();
    act(() => {
      expect(() => result.current.login({ ...loginData, token } as unknown as LoginApiResponse)).toThrow();
    });
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test.each([true, false])("updateUser gộp patch và lưu đúng storage remember=%p", (remember) => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData, remember));
    act(() => {
      result.current.updateUser({ fullName: "Tên mới" });
      result.current.updateUser({ avatar: "/avatars/new.png" });
    });
    expect(result.current.user).toEqual({ fullName: "Tên mới", username: "binh@example.test", roleName: "Chỉ xem", avatar: "/avatars/new.png", permisions: ["2.1"] });
    const storage = remember ? localStorage : sessionStorage;
    expect(JSON.parse(storage.getItem("currentUser")!)).toEqual(result.current.user);
    expect(storage.getItem("accessToken")).toBe("unit-new-session");
  });

  test("updateUser khi chưa đăng nhập hoặc sau logout không tạo lại phiên", () => {
    const { result } = renderAuth();
    act(() => result.current.updateUser({ fullName: "Không được lưu" }));
    expect(result.current.user).toBeNull();
    expect(sessionStorage.getItem("currentUser")).toBeNull();
    act(() => result.current.login(loginData));
    act(() => result.current.logout());
    act(() => result.current.updateUser({ fullName: "Không được lưu" }));
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test("đổi avatar không kích hoạt lại effect tải profile phụ thuộc updateUser", () => {
    const profileEffect = jest.fn();
    const { result } = renderHook(() => {
      const auth = useAuth();
      const name = auth.user?.fullName;
      const username = auth.user?.username;
      const updateUser = auth.updateUser;
      useEffect(() => { if (username) profileEffect(name, username, updateUser); }, [name, username, updateUser]);
      return auth;
    }, { wrapper: AuthProvider });
    act(() => result.current.login(loginData));
    expect(profileEffect).toHaveBeenCalledTimes(1);
    act(() => result.current.updateUser({ avatar: "/avatars/new.png" }));
    expect(profileEffect).toHaveBeenCalledTimes(1);
    act(() => result.current.updateUser({ fullName: "Tên mới" }));
    expect(profileEffect).toHaveBeenCalledTimes(2);
  });

  test("logout xóa user, token của hai storage và cache danh mục thật", async () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    seedSession(sessionStorage, "unit-other-session");
    await fetchCategoryWithCache("clubs", () => Promise.resolve([{ code: "PRIVATE" }]));
    act(() => result.current.logout());
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
    expect(sessionStorage.getItem("accessToken")).toBeNull();
    expect(getCachedCategoryData("clubs")).toBeNull();
  });

  test("login không được giữ cache Club của tài khoản trước", async () => {
    const { result } = renderAuth();
    await fetchCategoryWithCache("clubs", () => Promise.resolve([{ code: "PRIVATE" }]));
    act(() => result.current.login(loginData));
    expect(getCachedCategoryData("clubs")).toBeNull();
  });

  test("phiên bị verify từ chối cũng phải xóa cache của người dùng cũ", async () => {
    seedSession();
    await fetchCategoryWithCache("clubs", () => Promise.resolve([{ code: "PRIVATE" }]));
    verify.mockResolvedValueOnce(null);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(getCachedCategoryData("clubs")).toBeNull();
  });

  test.each(["success", "invalid", "error"])("unmount trước verify %s không được ghi/xóa storage hoặc log lỗi muộn", async (outcome) => {
    seedSession();
    const response = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(response.promise);
    const { unmount } = renderAuth();
    const signal = verify.mock.calls[0][0];
    unmount();
    await act(async () => {
      if (outcome === "success") response.resolve({ valid: true, fullName: "Dữ liệu muộn", permisions: [] });
      else if (outcome === "invalid") response.resolve(null);
      else response.reject(new TypeError("Lỗi muộn"));
    });
    expect(signal?.aborted).toBe(true);
    expect(localStorage.getItem("accessToken")).toBe("unit-old-session");
    expect(JSON.parse(localStorage.getItem("currentUser")!)).toEqual(savedUser);
    expect(console.error).not.toHaveBeenCalled();
  });

  test.each(["success", "invalid", "error"])("login lại cùng token chặn verify %s của lần trước", async (outcome) => {
    seedSession();
    const response = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(response.promise);
    const { result } = renderAuth();
    const signal = verify.mock.calls[0][0];
    act(() => result.current.login({ ...loginData, token: "unit-old-session" }));
    await act(async () => {
      if (outcome === "success") response.resolve({ valid: true, fullName: "Người cũ", permisions: ["9.1"] });
      else if (outcome === "invalid") response.resolve(null);
      else response.reject(new Error("Lỗi verify cũ"));
    });
    expect(signal?.aborted).toBe(true);
    expect(result.current.user?.username).toBe("binh@example.test");
    expect(result.current.user?.permisions).toEqual(["2.1"]);
    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem("accessToken")).toBe("unit-old-session");
    expect(console.error).not.toHaveBeenCalled();
  });

  test("logout hủy verify và response cũ không khôi phục phiên", async () => {
    seedSession();
    const response = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(response.promise);
    const { result } = renderAuth();
    const signal = verify.mock.calls[0][0];
    act(() => result.current.logout());
    await act(async () => response.resolve({ valid: true, permisions: ["9.1"] }));
    expect(signal?.aborted).toBe(true);
    expect(result.current.user).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test("StrictMode: verify null từ lượt đã cleanup không xóa token của lượt đang hoạt động", async () => {
    seedSession();
    const oldResponse = deferred<VerifyAuthResponse | null>();
    const currentResponse = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(oldResponse.promise).mockReturnValueOnce(currentResponse.promise);
    const { result } = renderHook(() => useAuth(), { wrapper: AuthProvider, reactStrictMode: true });
    await act(async () => currentResponse.resolve({ valid: true, fullName: "Phiên hiện tại", permisions: ["2.1"] }));
    await act(async () => oldResponse.resolve(null));
    expect(localStorage.getItem("accessToken")).toBe("unit-old-session");
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user?.fullName).toBe("Phiên hiện tại");
  });

  test("token thay đổi ngoài Context trong lúc verify không được lưu response của token cũ", async () => {
    seedSession();
    const response = deferred<VerifyAuthResponse | null>();
    verify.mockReturnValueOnce(response.promise);
    const { result } = renderAuth();
    seedSession(localStorage, "unit-replaced-session", { ...savedUser, fullName: "Phiên thay thế" });
    await act(async () => response.resolve({ valid: true, fullName: "Dữ liệu cũ", permisions: ["9.1"] }));
    expect(JSON.parse(localStorage.getItem("currentUser")!).fullName).toBe("Phiên thay thế");
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
  });

  test("verify quyền đã bị thu hồi không phục hồi quyền cũ nếu cache user hết quota", async () => {
    seedSession();
    failUserWrites();
    verify.mockResolvedValueOnce({ valid: true, permisions: [] });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.user?.permisions).toEqual([]);
    expect(result.current.isAuthenticated).toBe(true);
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test("cache user hết quota sau login không được để token mới đi cùng user cũ", () => {
    const { result } = renderAuth();
    act(() => result.current.login({ ...loginData, username: "old@example.test" }));
    failUserWrites();
    act(() => { expect(() => result.current.login({ ...loginData, token: "unit-next-session" })).not.toThrow(); });
    expect(result.current.user?.username).toBe("binh@example.test");
    expect(localStorage.getItem("accessToken")).toBe("unit-next-session");
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test.each([
    { fullName: {} }, { username: {} }, { roleName: [] }, { avatar: 123 },
  ])("verify metadata sai dạng %p không được đưa vào UI/cache", async (metadata) => {
    seedSession();
    verify.mockResolvedValueOnce({ valid: true, permisions: [], ...metadata } as unknown as VerifyAuthResponse);
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test("lỗi mạng cùng cache sai dạng không được giữ token mồ côi", async () => {
    seedSession(localStorage, "unit-token", {});
    verify.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test("token mới không lưu được thì không giữ user cũ với token đã bị xóa", () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key: string, value: string) {
      if (key === "accessToken") throw new DOMException("Storage quota", "QuotaExceededError");
      originalSetItem.call(this, key, value);
    });
    act(() => { expect(() => result.current.login({ ...loginData, token: "unit-next-token" })).toThrow("Storage quota"); });
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem("accessToken")).toBeNull();
  });

  test("updateUser khi cache hết quota vẫn cập nhật RAM, không làm Provider crash", () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    failUserWrites();
    expect(() => { act(() => result.current.updateUser({ fullName: "Tên mới" })); }).not.toThrow();
    expect(result.current.user?.fullName).toBe("Tên mới");
    expect(result.current.user?.permisions).toEqual(["2.1"]);
    expect(localStorage.getItem("currentUser")).toBeNull();
  });

  test("login sai token không được phá phiên hợp lệ đang có", () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    act(() => { expect(() => result.current.login({ ...loginData, token: "" })).toThrow(); });
    expect(result.current.user?.username).toBe("binh@example.test");
    expect(localStorage.getItem("accessToken")).toBe("unit-new-session");
  });

  test("verify đầy đủ vẫn khôi phục được user đúng khi cache trước đó sai dạng", async () => {
    seedSession(localStorage, "unit-token", { fullName: {}, permisions: "invalid" });
    verify.mockResolvedValueOnce({ valid: true, fullName: "Đúng người", username: "right@example.test", permisions: ["2.1"] });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.user).toMatchObject({ fullName: "Đúng người", username: "right@example.test", permisions: ["2.1"] });
  });

  test.each(["AbortError", "CancelError"])("hủy verify dạng %s không log lỗi hoặc cấp quyền khi chưa xác thực xong", async (name) => {
    seedSession();
    verify.mockRejectedValueOnce(Object.assign(new Error("Canceled"), { name }));
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.user).toBeNull();
    expect(localStorage.getItem("accessToken")).toBe("unit-old-session");
    expect(console.error).not.toHaveBeenCalled();
  });

  test("chuyển tài khoản trùng tên vẫn kích hoạt lại effect profile của phiên mới", () => {
    const profileEffect = jest.fn();
    const { result } = renderHook(() => {
      const auth = useAuth();
      const name = auth.user?.fullName;
      const username = auth.user?.username;
      const updateUser = auth.updateUser;
      useEffect(() => { if (name) profileEffect(name, username, updateUser); }, [name, username, updateUser]);
      return auth;
    }, { wrapper: AuthProvider });
    act(() => result.current.login({ token: "unit-account-one", fullName: "Tên trùng", permisions: [] }));
    expect(profileEffect).toHaveBeenCalledTimes(1);
    act(() => result.current.login({ token: "unit-account-two", fullName: "Tên trùng", permisions: [] }));
    expect(profileEffect).toHaveBeenCalledTimes(2);
  });

  test("callback updateUser giữ từ token cũ không sửa user của tài khoản mới", () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    const oldUpdate = result.current.updateUser;
    act(() => result.current.login({ ...loginData, token: "unit-other-account", fullName: "Người mới", username: "new@example.test" }));
    act(() => oldUpdate({ fullName: "Response profile của người cũ" }));
    expect(result.current.user?.fullName).toBe("Người mới");
    expect(result.current.user?.username).toBe("new@example.test");
    expect(JSON.parse(localStorage.getItem("currentUser")!).fullName).toBe("Người mới");
  });

  test("patch profile được queue trước login không ghi đè cache của phiên mới", () => {
    const { result } = renderAuth();
    act(() => result.current.login(loginData));
    act(() => {
      result.current.updateUser({ avatar: "/avatars/old.png" });
      result.current.updateUser({ fullName: "Patch của người cũ" });
      result.current.login({ ...loginData, token: "unit-other-account", fullName: "Người mới" });
    });
    expect(result.current.user?.fullName).toBe("Người mới");
    expect(JSON.parse(localStorage.getItem("currentUser")!).fullName).toBe("Người mới");
  });
});
