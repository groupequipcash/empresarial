import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const segmentos = new Set(["Comércio", "Serviços", "Indústria", "Tecnologia", "Saúde", "Educação", "Outro"]);
let schemaReady: Promise<void> | undefined;

function ensureSchema(connectionString: string) {
  schemaReady ??= (async () => {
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
  })().catch((error) => {
    schemaReady = undefined;
    throw error;
  });
  return schemaReady;
}

function field(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max + 1) : "";
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ message: "Formato de envio inválido." }, { status: 415 });
  }
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return NextResponse.json({ message: "Origem de envio inválida." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length") || 0) > 8192) {
    return NextResponse.json({ message: "Dados muito longos." }, { status: 413 });
  }

  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8192) return NextResponse.json({ message: "Dados muito longos." }, { status: 413 });
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("invalid body");
  } catch {
    return NextResponse.json({ message: "Dados inválidos. Confira o formulário." }, { status: 400 });
  }

  if (field(body.website, 120)) return NextResponse.json({ ok: true });

  const nome = field(body.nome, 100);
  const empresa = field(body.empresa, 120);
  const email = field(body.email, 160).toLowerCase();
  const telefone = field(body.telefone, 25);
  const segmento = field(body.segmento, 40);
  const valid = nome.length >= 2 && nome.length <= 100
    && empresa.length >= 2 && empresa.length <= 120
    && email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    && telefone.length <= 25 && telefone.replace(/\D/g, "").length >= 10
    && segmentos.has(segmento) && body.consentimento === true;
  if (!valid) {
    return NextResponse.json({ message: "Confira os campos obrigatórios e tente novamente." }, { status: 400 });
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error("DATABASE_URL is missing");
    return NextResponse.json({ message: "O formulário está temporariamente indisponível. Tente novamente em instantes." }, { status: 503 });
  }

  const now = new Date().toISOString();
  try {
    const sql = neon(connectionString);
    await ensureSchema(connectionString);
    await sql`INSERT INTO interesses (id, nome, empresa, email, telefone, segmento, consentimento_em, criado_em)
      VALUES (${crypto.randomUUID()}, ${nome}, ${empresa}, ${email}, ${telefone}, ${segmento}, ${now}, ${now})`;
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("Failed to save interest submission", error);
    return NextResponse.json({ message: "Não foi possível salvar sua solicitação agora. Tente novamente." }, { status: 503 });
  }
}

