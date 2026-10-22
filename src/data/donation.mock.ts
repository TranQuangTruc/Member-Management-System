
import type { DonationRecord } from "../types/typesDonation";
import { getPartners } from "./partners.mock";

// Tao lich su tai tro cho tat ca doi tac
const createDonationData = (): DonationRecord[] => {
  const partners = getPartners();

  return partners.flatMap((partner, partnerIndex) => {
    // Moi doi tac co tu 2 den 4 lich su tai tro
    const recordCount = 2 + (partnerIndex % 3);

    return Array.from({ length: recordCount }, (_, recordIndex) => {
      const id = partnerIndex * 10 + recordIndex + 1;
      const isMoney = recordIndex % 2 === 0;

      const amount = isMoney
        ? 10_000_000 + ((partnerIndex + recordIndex) % 5) * 5_000_000
        : 0;

      const date = new Date(
        2022,
        (partnerIndex + recordIndex) % 12,
        ((partnerIndex + recordIndex) % 28) + 1,
      );

      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");

      return {
        id,
        partnerId: partner.id,
        date: `${year}-${month}-${day}`,
        content: `Tài trợ chương trình ${recordIndex + 1}`,
        product: isMoney ? "Hiện kim" : "Khẩu trang",
        unit: isMoney ? "VNĐ" : "Hộp",
        quantity: isMoney ? 1 : 50 + partnerIndex,
        amount,
        recipient: `Người nhận ${(partnerIndex % 3) + 1}`,
        attachment: recordIndex % 2 === 0
          ? "Xem file đính kèm"
          : "",
      };
    });
  });
};

// Khoi tao du lieu mau
export const donationData: DonationRecord[] = createDonationData();
