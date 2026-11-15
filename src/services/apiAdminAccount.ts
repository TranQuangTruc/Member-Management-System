export type AdminAccountResponse = {
  username: string;
  fullName: string;
  phone: string;
  role: number;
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

// Lấy danh sách tài khoản quản trị từ hệ thống.
export const getListAdminAccount = async ({
  signal,
}: GetListAdminAccountProps = {}): Promise<AdminAccountResponse[]> => {
  const res = await fetch("/api/AdminAccount", {
    method: "GET",
    signal,
  });

  if (!res.ok) {
    throw new Error(
      `Lấy danh sách tài khoản quản trị thất bại (${res.status}).`
    );
  }

  const data: AdminAccountResponse[] = await res.json();

  // Chỉ trả các trường cần dùng, loại bỏ password trong phản hồi BE.
  return data.map((account) => ({
    username: account.username,
    fullName: account.fullName,
    phone: account.phone,
    role: account.role,
    isActive: account.isActive,
    lastAccess: account.lastAccess,
    avatar: account.avatar,
  }));
};

// Thêm mới tài khoản quản trị kèm ảnh đại diện nếu có.
export const addAdminAccount = async (
  account: CreateAdminAccountPayload
): Promise<string> => {
  const formData = new FormData();

  formData.append("UserName", account.username);
  formData.append("Password", account.password);
  formData.append("FullName", account.fullName);
  formData.append("Phone", account.phone);
  formData.append("RoleId", String(account.roleId));
  formData.append("IsActive", String(account.isActive));

  if (account.avatarImage) {
    formData.append("AvatarImage", account.avatarImage);
  }

  const res = await fetch("/api/AdminAccount", {
    method: "POST",
    body: formData,
  });

  const result = await res.text();

  if (!res.ok) {
    throw new Error(`Không thể thêm tài khoản (${res.status}).`);
  }

  return result;
};
