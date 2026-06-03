import { NextRequest } from "next/server";
import { createElement, type ReactElement } from "react";
import { renderToStream, type DocumentProps } from "@react-pdf/renderer";
import { BriefingLojaPdf } from "@/lib/briefing-loja-pdf";
import { getBriefingLojaById } from "@/lib/briefing-loja-actions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function slug(s: string) {
  return (s || "briefing")
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50) || "briefing";
}

async function streamToBuffer(stream: NodeJS.ReadableStream): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function buildPdf(data: Record<string, unknown>): Promise<Response> {
  const element = createElement(BriefingLojaPdf, { data }) as ReactElement<DocumentProps>;
  const stream = await renderToStream(element);
  const buffer = await streamToBuffer(stream as unknown as NodeJS.ReadableStream);
  const nome = slug(data.nomeMarca as string);
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="briefing-${nome}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

// Gera o PDF a partir dos dados enviados pelo formulário (camelCase)
export async function POST(req: NextRequest) {
  const data = (await req.json()) as Record<string, unknown>;
  return buildPdf(data);
}

// Gera o PDF de um briefing já salvo: /api/briefings-loja/pdf?id=<uuid>
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return new Response("Parâmetro 'id' obrigatório", { status: 400 });
  const data = await getBriefingLojaById(id);
  if (!data) return new Response("Briefing não encontrado", { status: 404 });
  return buildPdf(data);
}
