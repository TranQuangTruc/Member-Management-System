import { toast } from "../utils/toast";
import { handleApiError, showApiErrorToast, withSignal } from "./apiHelper";
import { AdminAccountService, OpenAPI } from "./generated";
import { request as __request } from "./generated/core/request";

export type AdminAccountResponse = {
  username: string;
  fullName: string;
  phone: string;
  role: number | null;
  isActive: boolean;
  lastAccess: string | null;
  avatar: string | null;
};

export type CreateAdminAccountPayload = {
  username: string;
  password: string;
  fullName: string;
  phone: string;
  roleId: number;
  isActive: boolean;
  avatarImage?: File;
};

export type UpdateAdminAccountPayload = {
  fullName: string;
  phone: string;
  roleId: number;
  isActive: boolean;
  password?: string;
  avatar?: string | null;
  avatarImage?: File;
};

export interface GetListAdminAccountProps {
  signal?: AbortSignal;
}

const mapAdminAccountDto = (account: any): AdminAccountResponse => ({
  username: account?.username ?? account?.userName ?? "",
  fullName: account?.fullName ?? "",
  phone: account?.phone ?? "",
  role: account?.role ?? account?.roleId ?? null,
  isActive: Boolean(account?.isActive),
  lastAccess: account?.lastAccess ?? null,
  avatar: account?.avatar ?? null,
});

export const getListAdminAccount = async ({
  signal,
}: GetListAdminAccountProps = {}): Promise<AdminAccountResponse[]> => {
  // Lấy danh sách tài khoản quản trị qua AdminAccountService
  try {
    const promise = AdminAccountService.getApiAdminAccount();
    const data = await withSignal(promise, signal);
    return Array.isArray(data) ? data.map(mapAdminAccountDto) : [];
  } catch (error) {
    return handleApiError(
      error,
      "Lấy danh sách tài khoản quản trị thất bại.",
    );
  }
};

export const getAdminAccountByUsername = async (
  username: string,
  signal?: AbortSignal,
): Promise<AdminAccountResponse> => {
  // Lấy chi tiết tài khoản quản trị theo username
  const list = await getListAdminAccount({ signal });
  const found = list.find(
    (acc) => acc.username.toLowerCase() === username.toLowerCase(),
  );
  if (found) return found;
  throw new Error("Không tìm thấy tài khoản quản trị");
};

export const addAdminAccount = async (
  account: CreateAdminAccountPayload,
): Promise<AdminAccountResponse> => {
  // Thêm mới tài khoản quản trị kèm ảnh đại diện qua AdminAccountService
  const payload = {
    UserName: account.username,
    Password: account.password,
    FullName: account.fullName,
    Phone: account.phone,
    RoleId: Number(account.roleId),
    IsActive: Boolean(account.isActive),
    ...(account.avatarImage ? { AvatarImage: account.avatarImage } : {}),
  };
  try {
    const result = await AdminAccountService.postApiAdminAccount(payload);
    if (result?.username === null) {
      const duplicateErr = new Error("Tài khoản đã tồn tại.");
      toast.error(duplicateErr.message);
      throw duplicateErr;
    }
    if (!result || !(result.username || result.userName)) {
      throw new Error("Không thể xác nhận tài khoản đã được lưu.");
    }
    toast.success("Thêm tài khoản thành công");
    return mapAdminAccountDto(result);
  } catch (error: any) {
    if (!error?.message?.includes("tồn tại")) {
      showApiErrorToast(toast.error, error, "Không thể thêm tài khoản.");
    }
    return handleApiError(error, "Không thể thêm tài khoản.");
  }
};

export const updateAdminAccount = async (
  username: string,
  account: UpdateAdminAccountPayload,
): Promise<AdminAccountResponse> => {
  // Cập nhật tài khoản quản trị theo username (dùng MSW khi BE chưa mở endpoint)
  const formData: Record<string, unknown> = {
    FullName: account.fullName,
    Phone: account.phone,
    RoleId: Number(account.roleId),
    IsActive: Boolean(account.isActive),
  };
  if (account.password) {
    formData.Password = account.password;
  }
  if (account.avatarImage) {
    formData.AvatarImage = account.avatarImage;
  } else if (account.avatar !== undefined) {
    formData.Avatar = account.avatar ?? "";
  }

  try {
    const result = await __request<any>(OpenAPI, {
      method: "PUT",
      url: "/api/AdminAccount/{username}",
      path: { username },
      formData,
      mediaType: "multipart/form-data",
    });
    if (result === false) throw new Error("Không thể cập nhật tài khoản.");
    const saved = result?.username || result?.userName
      ? result
      : await getAdminAccountByUsername(username);
    toast.success("Cập nhật thông tin tài khoản thành công!");
    return mapAdminAccountDto(saved);
  } catch (error) {
    showApiErrorToast(
      toast.error,
      error,
      "Cập nhật thông tin tài khoản thất bại.",
    );
    return handleApiError(error, "Cập nhật thông tin tài khoản thất bại.");
  }
};

export const deleteAdminAccount = async (
  username: string,
): Promise<boolean> => {
  // Xóa tài khoản quản trị theo username (dùng MSW khi BE chưa mở endpoint)
  try {
    const deleted = await __request(OpenAPI, {
      method: "DELETE",
      url: "/api/AdminAccount/{username}",
      path: { username },
    });
    if (deleted === false) throw new Error("Không thể xóa tài khoản.");
    toast.success(`Đã xóa tài khoản "${username}" thành công!`);
    return true;
  } catch (error) {
    showApiErrorToast(toast.error, error, "Xóa tài khoản thất bại.");
    return handleApiError(error, "Xóa tài khoản thất bại.");
  }
};
