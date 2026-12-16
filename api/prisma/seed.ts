import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { defaultCategories } from '../src/lib/default-categories.js';
import { prisma } from '../src/lib/prisma.js';

const DEMO_EMAIL = 'demo@financas.dev';
const DEMO_PASSWORD = 'demo1234';

// Data no fuso UTC, só com dia (a coluna é @db.Date)
function day(monthsAgo: number, dayOfMonth: number) {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, dayOfMonth));
}

async function main() {
  // As transações saem primeiro: o banco não deixa apagar uma categoria em uso
  await prisma.transaction.deleteMany({ where: { user: { email: DEMO_EMAIL } } });
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });

  const user = await prisma.user.create({
    data: {
      name: 'Usuário Demo',
      email: DEMO_EMAIL,
      passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
      categories: { create: defaultCategories },
    },
    include: { categories: true },
  });

  const cat = (name: string) => {
    const found = user.categories.find((c) => c.name === name);
    if (!found) throw new Error(`Categoria ${name} não encontrada`);
    return found;
  };

  const monthly = [
    { description: 'Salário', cents: 450000, day: 5, category: 'Salário' },
    { description: 'Aluguel', cents: 140000, day: 8, category: 'Moradia' },
    { description: 'Mercado', cents: 68000, day: 12, category: 'Alimentação' },
    { description: 'Combustível', cents: 32000, day: 15, category: 'Transporte' },
    { description: 'Curso online', cents: 9900, day: 18, category: 'Educação' },
    { description: 'Cinema e jantar', cents: 18000, day: 22, category: 'Lazer' },
  ];

  const data = [];
  for (let m = 0; m < 6; m++) {
    for (const t of monthly) {
      const category = cat(t.category);
      // pequena variação para os gráficos não ficarem iguais todo mês
      const variation = category.type === 'EXPENSE' ? 1 + ((m * 7) % 5) / 20 : 1;
      data.push({
        description: t.description,
        amountCents: Math.round(t.cents * variation),
        date: day(m, t.day),
        type: category.type,
        categoryId: category.id,
        userId: user.id,
      });
    }
    if (m % 2 === 0) {
      const category = cat('Freelance');
      data.push({
        description: 'Projeto freelance',
        amountCents: 80000,
        date: day(m, 20),
        type: category.type,
        categoryId: category.id,
        userId: user.id,
      });
    }
  }

  await prisma.transaction.createMany({ data });
  console.log(`Seed ok: ${DEMO_EMAIL} / ${DEMO_PASSWORD} com ${data.length} transações`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
