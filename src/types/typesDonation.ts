export interface DonationRecord {
  id: number;
  date: string;
  content: string;
  product: string;
  unit: string;
  quantity: number;
  amount: number;
  recipient: string;
  attachment?: string;
}