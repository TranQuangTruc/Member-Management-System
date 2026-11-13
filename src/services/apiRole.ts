import { toast } from "../utils/toast";

export const getRole = async () => {
  const res = await fetch("/api/Role", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Lấy danh sách vai trò thất bại");
  }
  return await res.json();
};

export const postRole = async (
  code: string,
  name: string,
  permisions: string[] | null
) => {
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
  return data;
};

export const deleteRole = async (roleId: number) => {
  const res = await fetch(`/api/Role?roleId=${roleId}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Xóa vai trò thất bại");
  }
  toast.success(`Đã xóa vai trò ${roleId}`);
  return await res.json();
};
