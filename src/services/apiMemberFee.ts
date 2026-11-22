import { toast } from "../utils/toast";

export const getMemberFee = async (
  memberCode?: string,
  pageNumber = 1,
  pageSize = 6,
) => {
  const code = memberCode?.trim() || "All";
  const res = await fetch(
    `/api/MemberFee/admin/${code}/${pageNumber}/${pageSize}`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  if (!res.ok) {
    throw new Error("Lấy thông tin hội phí thất bại");
  }
  return await res.json();
};

export const postMemberFee = async (
  memberCode: string,
  amountMoney: number,
  payingFeeDate: string,
  payingContent: string | null,
) => {
  const res = await fetch("/api/MemberFee", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      memberCode,
      amountMoney,
      payingFeeDate,
      payingContent,
    }),
  });
  if (!res.ok) {
    toast.error("Thêm hội phí thất bại");
    throw new Error("Thêm hội phí thất bại");
  }
  const data = await res.json();
  return data;
};

export const putMemberFee = async (
  id: number,
  memberCode: string,
  amountMoney: number,
  payingFeeDate: string,
  payingContent: string | null,
) => {
  const res = await fetch(`/api/MemberFee/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      memberCode,
      amountMoney,
      payingFeeDate,
      payingContent,
    }),
  });
  if (!res.ok) {
    toast.error("Chỉnh sửa phí thất bại");
    throw new Error("Chỉnh sửa phí thất bại");
  }
  const data = await res.json();
  return data;
};

export const deleteMemberFee = async (id: number) => {
  const res = await fetch(`/api/MemberFee/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
  const data = await res.text();
  if (!res.ok || data !== "true") {
    toast.error(`Xóa hội phí ${id} thất bại`);
    throw new Error(`Xóa hội phí ${id} thất bại`);
  }
  return data;
};
