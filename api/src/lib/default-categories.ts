import type { TransactionType } from '../generated/prisma/enums.js';

export const defaultCategories: { name: string; color: string; type: TransactionType }[] = [
  { name: 'Salário', color: '#16a34a', type: 'INCOME' },
  { name: 'Freelance', color: '#0d9488', type: 'INCOME' },
  { name: 'Outras receitas', color: '#65a30d', type: 'INCOME' },
  { name: 'Moradia', color: '#dc2626', type: 'EXPENSE' },
  { name: 'Alimentação', color: '#ea580c', type: 'EXPENSE' },
  { name: 'Transporte', color: '#ca8a04', type: 'EXPENSE' },
  { name: 'Saúde', color: '#db2777', type: 'EXPENSE' },
  { name: 'Lazer', color: '#7c3aed', type: 'EXPENSE' },
  { name: 'Educação', color: '#2563eb', type: 'EXPENSE' },
  { name: 'Outras despesas', color: '#64748b', type: 'EXPENSE' },
];
