import { toast } from "../utils/toast";
import { handleApiError, withSignal } from "./apiHelper";
import { AdminAccountService } from "./generated";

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

export interface GetListAdminAccountProps {
  signal?: AbortSignal;
}

export const getListAdminAccount = async ({
  signal,
}: GetListAdminAccountProps = {}): Promise<AdminAccountResponse[]> => {
  // Lấy danh sách tài khoản quản trị qua AdminAccountService
  try {
    const promise = AdminAccountService.getApiAdminAccount();
    const data = await withSignal(promise, signal);
    return Array.isArray(data)
      ? data.map((account) => ({
          username: account.username,
          fullName: account.fullName,
          phone: account.phone,
          role: account.role,
          isActive: Boolean(account.isActive),
          lastAccess: account.lastAccess,
          avatar: account.avatar,
        }))
      : [];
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
): Promise<string> => {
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
      toast.error(`Tài khoản đã tồn tại.`);
      throw new Error(`Tài khoản đã tồn tại.`);
    }
    toast.success("Thêm tài khoản thành công");
    return result;
  } catch (error: any) {
    if (error?.message?.includes("tồn tại")) throw error;
    toast.error("Không thể thêm tài khoản.");
    return handleApiError(error, "Không thể thêm tài khoản.");
  }
};
