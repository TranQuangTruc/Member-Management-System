import type { MembershipFeeStatus } from "../types/typesMembershipFee";

export const membershipFeeStatusLabels: Record<MembershipFeeStatus, string> = {
  pending: "Chưa hoàn thành",
  completed: "Đã hoàn thành",
};

export const formatMembershipFeeAmount = (amount: number): string =>
  amount.toLocaleString("vi-VN");

