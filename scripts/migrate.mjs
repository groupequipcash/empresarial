import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");

const sql = neon(connectionString);
await sql`
  CREATE TABLE IF NOT EXISTS interesses (
    id uuid PRIMARY KEY,
    nome varchar(100) NOT NULL,
    empresa varchar(120) NOT NULL,
    email varchar(160) NOT NULL,
    telefone varchar(25) NOT NULL,
    segmento varchar(40) NOT NULL,
    consentimento_em timestamptz NOT NULL,
    criado_em timestamptz NOT NULL
  )
`;
await sql`CREATE INDEX IF NOT EXISTS interesses_criado_em_idx ON interesses (criado_em DESC)`;
console.log("Tabela de solicitações pronta.");
