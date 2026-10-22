export type DonationRecord = {
  id: number;
  partnerId: string;
  date: string;
  content: string;
  product: string;
  unit: string;
  quantity: number;
  amount: number;
  recipient: string;
  attachment?: string;
  attachmentUrl?: string;
};