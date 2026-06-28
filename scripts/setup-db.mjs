/**
 * Supabase tablolarını bir kez oluşturur.
 * .env içinde DATABASE_URL gerekli:
 * Supabase → Project Settings → Database → Connection string → URI
 *
 * Kullanım: npm run db:setup
 */
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import pg from "pg";
import dotenv from "dotenv";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
dotenv.config({ path: join(root, ".env.local") });
dotenv.config({ path: join(root, ".env") });

const url = process.env.DATABASE_URL;
if (!url) {
  console.error(
    "\n❌ DATABASE_URL bulunamadı.\n" +
      "Supabase Dashboard → Project Settings → Database → Connection string (URI)\n" +
      "değerini .env dosyasına ekle:\n\n" +
      "DATABASE_URL=postgresql://postgres.[ref]:[ŞİFRE]@...\n"
  );
  process.exit(1);
}

const sql = readFileSync(
  join(root, "supabase/migrations/001_initial_schema.sql"),
  "utf8"
);

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: false } });

try {
  await client.connect();
  await client.query(sql);
  const { rows } = await client.query(
    "select name, emoji from categories order by name"
  );
  console.log("\n✅ Tablolar hazır. Kategoriler:");
  for (const r of rows) console.log(`   ${r.emoji} ${r.name}`);
  console.log("\nŞimdi: npm run dev\n");
} catch (err) {
  console.error("\n❌ Kurulum hatası:", err instanceof Error ? err.message : err);
  process.exit(1);
} finally {
  await client.end();
}
