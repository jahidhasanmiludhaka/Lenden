export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  merchant: string;
  amount: number;
  currency: string;
  date: string;
  category: string;
  description: string;
  imageUrl?: string;
  createdAt: number;
}
