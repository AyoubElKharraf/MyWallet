export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Account {
  id: string;
  userId: string;
  name: string;
  type: "checking" | "savings" | "investment";
  balance: number;
  currency: string;
  accountNumber: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  fromAccountId: string | null;
  toAccountId: string | null;
  fromName: string;
  toName: string;
  amount: number;
  currency: string;
  type: "transfer" | "deposit" | "withdrawal";
  status: "completed" | "pending" | "failed";
  description: string;
  createdAt: string;
}

export interface BalancePoint {
  date: string;
  balance: number;
}

export interface DashboardData {
  accounts: Account[];
  recentTransactions: Transaction[];
  balanceHistory: BalancePoint[];
  totalBalance: number;
}
