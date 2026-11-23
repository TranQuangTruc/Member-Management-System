import { toast } from "../utils/toast";
import { handleApiError } from "./apiHelper";
import { MemberFeeService } from "./generated";

export const getMemberFee = async (
  memberCode?: string,
  pageNumber = 1,
  pageSize = 6,
) => {
  // Lấy thông tin hội phí có phân trang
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
  // Thêm mới hội phí qua MemberFeeService
  try {
    const data = await MemberFeeService.postApiMemberFee({
      memberCode,
      amountMoney,
      payingFeeDate,
      payingContent: payingContent ?? undefined,
    } as any);
    return data;
  } catch (error) {
    toast.error("Thêm hội phí thất bại");
    return handleApiError(error, "Thêm hội phí thất bại");
  }
};

export const putMemberFee = async (
  id: number,
  memberCode: string,
  amountMoney: number,
  payingFeeDate: string,
  payingContent: string | null,
) => {
  // Chỉnh sửa phí theo ID qua MemberFeeService
  try {
    const data = await MemberFeeService.putApiMemberFee(id, {
      memberCode,
      amountMoney,
      payingFeeDate,
      payingContent: payingContent ?? undefined,
    } as any);
    return data;
  } catch (error) {
    toast.error("Chỉnh sửa phí thất bại");
    return handleApiError(error, "Chỉnh sửa phí thất bại");
  }
};

export const deleteMemberFee = async (id: number) => {
  // Xóa bản ghi phí theo ID qua MemberFeeService
  try {
    const result = await MemberFeeService.deleteApiMemberFee(id);
    if (result === false || result === "false") {
      throw new Error(`Xóa hội phí ${id} thất bại`);
    }
    return result;
  } catch (error) {
    toast.error("Xóa phí thất bại");
    return handleApiError(error, "Xóa phí thất bại");
  }
};
