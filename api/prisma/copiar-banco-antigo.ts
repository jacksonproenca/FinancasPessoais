// Uso único: copia as contas e os lançamentos do banco antigo (Render) para o novo (Neon).
// Roda no deploy só quando OLD_DATABASE_URL está definida. O banco antigo é apenas lido.
import 'dotenv/config';
import pg from 'pg';

const DEMO_EMAIL = 'demo@financas.dev';

type UserRow = {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
  googleId: string | null;
  createdAt: string;
};
type CategoryRow = { id: string; name: string; color: string; type: string; createdAt: string };
type TransactionRow = {
  id: string;
  description: string;
  amountCents: number;
  date: string;
  type: string;
  categoryId: string;
  createdAt: string;
  updatedAt: string;
};

function connect(url: string) {
  // O endereço externo do Render exige conexão criptografada
  const external = new URL(url).hostname.endsWith('.render.com');
  return new pg.Client({ connectionString: url, ...(external ? { ssl: true } : {}) });
}

async function copyUser(from: pg.Client, to: pg.Client, user: UserRow) {
  // Datas são lidas como texto para não mudarem de dia por causa do fuso
  const { rows: categories } = await from.query<CategoryRow>(
    `SELECT id, name, color, type::text, "createdAt"::text FROM "Category" WHERE "userId" = $1`,
    [user.id],
  );
  const { rows: transactions } = await from.query<TransactionRow>(
    `SELECT id, description, "amountCents", date::text, type::text, "categoryId",
            "createdAt"::text, "updatedAt"::text
     FROM "Transaction" WHERE "userId" = $1`,
    [user.id],
  );

  // Já copiado antes? Então não mexe, para não trazer de volta o que foi apagado depois.
  const { rows: copied } = await to.query(`SELECT 1 FROM "Transaction" WHERE id = ANY($1) LIMIT 1`, [
    transactions.map((t) => t.id),
  ]);
  if (copied.length > 0) return 'já copiada';

  // Se a pessoa já entrou no app novo, aproveita a conta que foi criada
  const { rows: existing } = await to.query<{ id: string }>(
    `SELECT id FROM "User" WHERE email = $1 OR "googleId" = $2 LIMIT 1`,
    [user.email, user.googleId],
  );
  const userId = existing[0]?.id ?? user.id;
  if (!existing[0]) {
    await to.query(
      `INSERT INTO "User" (id, name, email, "passwordHash", "googleId", "createdAt")
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [user.id, user.name, user.email, user.passwordHash, user.googleId, user.createdAt],
    );
  }

  const categoryIds = new Map<string, string>();
  for (const c of categories) {
    await to.query(
      `INSERT INTO "Category" (id, name, color, type, "userId", "createdAt")
       VALUES ($1, $2, $3, $4::"TransactionType", $5, $6)
       ON CONFLICT ("userId", name) DO NOTHING`,
      [c.id, c.name, c.color, c.type, userId, c.createdAt],
    );
    const { rows } = await to.query<{ id: string }>(
      `SELECT id FROM "Category" WHERE "userId" = $1 AND name = $2`,
      [userId, c.name],
    );
    categoryIds.set(c.id, rows[0]!.id);
  }

  for (const t of transactions) {
    await to.query(
      `INSERT INTO "Transaction"
         (id, description, "amountCents", date, type, "categoryId", "userId", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5::"TransactionType", $6, $7, $8, $9)`,
      [t.id, t.description, t.amountCents, t.date, t.type, categoryIds.get(t.categoryId), userId, t.createdAt, t.updatedAt],
    );
  }
  return `${transactions.length} lançamentos copiados`;
}

async function main() {
  const oldUrl = process.env.OLD_DATABASE_URL;
  const newUrl = process.env.DATABASE_URL;
  if (!oldUrl) return console.log('Cópia do banco antigo: nada a fazer');
  if (!newUrl || oldUrl === newUrl) throw new Error('OLD_DATABASE_URL precisa ser diferente de DATABASE_URL');

  const from = connect(oldUrl);
  const to = connect(newUrl);
  try {
    await from.connect();
    await to.connect();
    await from.query('BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
    // Tudo ou nada: se algo falhar, o banco novo fica como estava
    await to.query('BEGIN');

    const { rows: users } = await from.query<UserRow>(
      `SELECT id, name, email, "passwordHash", "googleId", "createdAt"::text FROM "User" WHERE email <> $1`,
      [DEMO_EMAIL],
    );
    for (const [i, user] of users.entries()) {
      console.log(`Conta ${i + 1} de ${users.length}: ${await copyUser(from, to, user)}`);
    }
    await to.query('COMMIT');
  } finally {
    // Sem COMMIT, o banco desfaz a cópia ao fechar a conexão
    await from.end();
    await to.end();
  }
}

main().catch((e) => {
  console.error('Cópia do banco antigo falhou:', e instanceof Error ? e.message : e);
  process.exit(1);
});
