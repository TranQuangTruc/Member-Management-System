import { toast } from "../utils/toast";
import type { Role } from "../types/typesRole";

// Lay danh sach tat ca cac vai tro tu he thong.
export const getRole = async (signal?: AbortSignal): Promise<Role[]> => {
  const res = await fetch("/api/Role", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    signal,
  });
  if (!res.ok) {
    throw new Error("Lấy danh sách vai trò thất bại");
  }
  const data = await res.json();
  return Array.isArray(data)
    ? data.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        permissionIds: item.permissionIds ?? item.permisions ?? [],
      }))
    : [];
};

// Lay thong tin chi tiet mot vai tro theo ID.
export const getRoleById = async (
  id: number | string,
  signal?: AbortSignal
): Promise<Role> => {
  try {
    const res = await fetch(`/api/Role/${id}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      signal,
    });
    if (res.ok) {
      const item = await res.json();
      return {
        id: item.id,
        code: item.code,
        name: item.name,
        permissionIds: item.permissionIds ?? item.permisions ?? [],
      };
    }
  } catch {
    // Fallback lay danh sach neu khong co endpoint rieng theo ID
  }

  const list = await getRole(signal);
  const found = list.find((r) => String(r.id) === String(id));
  if (found) return found;

  throw new Error("Không tìm thấy vai trò");
};

// Tao moi mot vai tro va phan quyen.
export const postRole = async (
  code: string,
  name: string,
  permisions: string[] | null
): Promise<Role> => {
  const res = await fetch("/api/Role", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      code,
      name,
      permisions,
    }),
  });
  if (!res.ok) {
    toast.error("Thêm vai trò thất bại");
    throw new Error("Thêm vai trò thất bại");
  }
  const data = await res.json();
  if (data?.id === 0) {
    toast.error("Thêm vai trò thất bại");
    throw new Error("Thêm vai trò thất bại");
  }
  toast.success("Thêm vai trò thành công");
  return {
    id: data.id,
    code: data.code ?? code,
    name: data.name ?? name,
    permissionIds: data.permissionIds ?? data.permisions ?? permisions ?? [],
  };
};

// Cap nhat thong tin va phan quyen cua vai tro.
export const putRole = async (
  id: number,
  code: string,
  name: string,
  permisions: string[] | null
): Promise<Role> => {
  const res = await fetch(`/api/Role/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id,
      code,
      name,
      permisions,
    }),
  });
  if (!res.ok) {
    toast.error("Cập nhật vai trò thất bại");
    throw new Error("Cập nhật vai trò thất bại");
  }
  const data = await res.json().catch(() => ({ id, code, name, permisions }));
  toast.success("Cập nhật vai trò thành công");
  return {
    id: data.id ?? id,
    code: data.code ?? code,
    name: data.name ?? name,
    permissionIds: data.permissionIds ?? data.permisions ?? permisions ?? [],
  };
};

// Xoa mot vai tro khoi he thong theo ID.
export const deleteRole = async (roleId: number): Promise<boolean> => {
  const res = await fetch(`/api/Role?roleId=${roleId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    toast.error("Xóa vai trò thất bại");
    throw new Error("Xóa vai trò thất bại");
  }
  toast.success("Đã xóa vai trò thành công");
  return true;
};

