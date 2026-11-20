import { getListMember } from "./apiMeeting";
import { mapRecipientLabels } from "../utils/notificationRecipients";
import type { Attendee } from "../types/typesMeeting";

const memberTypeLabels: Record<string, string> = {
  Executive: "Ban chấp hành",
  Enterprise: "Khách hàng doanh nghiệp",
  Individual: "Khách hàng cá nhân",
  CustomerPartner: "Đối tác doanh nghiệp",
  IndividualPartner: "Đối tác cá nhân",
};

export const getNotificationRecipients = async (signal?: AbortSignal): Promise<Attendee[]> => {
  const recipients = new Map<string, Attendee>();
  const pageSize = 100;
  for (let pageNumber = 1; ; pageNumber += 1) {
    const batch = await getListMember({ pageNumber, pageSize, signal });
    const size = recipients.size;
    for (const member of batch) {
      const code = member.loginCode?.trim();
      if (!code) continue;
      recipients.set(code, {
        id: code,
        code,
        name: member.memberName || code,
        email: member.email ?? "",
        memberType: memberTypeLabels[member.memberType] ?? member.memberType ?? "",
        field: mapRecipientLabels(member.field, "field"),
        market: mapRecipientLabels(member.market, "market"),
        targetCustomer: mapRecipientLabels(member.targetCustomers, "targetCustomer"),
        scale: mapRecipientLabels(member.size, "scale"),
      });
    }
    if (batch.length < pageSize) return Array.from(recipients.values());
    if (recipients.size === size) throw new Error("Không thể tải tiếp danh sách người nhận.");
  }
};
