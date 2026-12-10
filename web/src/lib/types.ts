// Os "formatos" dos dados que a API devolve. Espelham as respostas do backend.

export type TransactionType = 'INCOME' | 'EXPENSE';

export type User = {
  id: string;
  name: string;
  email: string;
};

export type AuthResponse = {
  token: string;
  user: User;
};

export type Category = {
  id: string;
  name: string;
  color: string;
  type: TransactionType;
  transactionCount: number;
};

export type Transaction = {
  id: string;
  description: string;
  amountCents: number;
  /** "AAAA-MM-DD" */
  date: string;
  type: TransactionType;
  categoryId: string;
  category: { id: string; name: string; color: string };
};

export type TransactionList = {
  data: Transaction[];
  total: number;
  page: number;
  pageSize: number;
  totals: { incomeCents: number; expenseCents: number };
};

export type MonthTotals = {
  incomeCents: number;
  expenseCents: number;
  balanceCents: number;
};

export type CategoryTotal = {
  categoryId: string;
  name: string;
  color: string;
  type: TransactionType;
  totalCents: number;
};

export type Dashboard = {
  month: string;
  summary: MonthTotals;
  previous: MonthTotals;
  expensesByCategory: CategoryTotal[];
  incomesByCategory: CategoryTotal[];
  monthly: { month: string; incomeCents: number; expenseCents: number }[];
};
