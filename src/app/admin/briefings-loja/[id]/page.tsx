import { getBriefingLojaById } from "@/lib/briefing-loja-actions";
import { notFound } from "next/navigation";
import Link from "next/link";

export const dynamic = "force-dynamic";

const SECTIONS = [
  { label: "01 · Sobre a Marca", fields: [
    { key: "nomeMarca",           label: "Nome da marca" },
    { key: "nomeResponsavel",     label: "Responsável" },
    { key: "origemNome",          label: "Origem do nome" },
    { key: "comoNasceu",          label: "Como nasceu" },
    { key: "historiaPessoal",     label: "História pessoal" },
    { key: "marcoImportante",     label: "Maior marco" },
    { key: "marcaComoPersonagem", label: "Se fosse uma pessoa" },
    { key: "valorCentral",        label: "Valor central" },
  ]},
  { label: "02 · Produto", fields: [
    { key: "produtosPrincipais", label: "Produtos" },
    { key: "carroChefe",         label: "Carro-chefe" },
    { key: "dificuldadeVender",  label: "Dificuldade de vender" },
    { key: "ticketMedio",        label: "Ticket médio" },
    { key: "processoCriacao",    label: "Processo / origem" },
    { key: "diferencialProduto", label: "Diferencial" },
    { key: "materiais",          label: "Materiais" },
    { key: "lancamentos",        label: "Lançamentos / coleções" },
  ]},
  { label: "03 · Público", fields: [
    { key: "quemECliente",   label: "Quem é a cliente" },
    { key: "faixaEtaria",    label: "Faixa etária" },
    { key: "ondeMora",       label: "Onde mora" },
    { key: "poderAquisitivo",label: "Poder aquisitivo" },
    { key: "comoDescobre",   label: "Como descobre" },
    { key: "motivacaoCompra",label: "Motivação de compra" },
    { key: "oQueElogia",     label: "O que elogia" },
    { key: "oQueReclama",    label: "O que reclama" },
    { key: "personaIdeal",   label: "Persona ideal" },
    { key: "quemNaoE",       label: "Quem NÃO é cliente" },
  ]},
  { label: "04 · Presença Digital", fields: [
    { key: "redesAtuais",     label: "Redes que tem" },
    { key: "instagramArroba", label: "@ Instagram" },
    { key: "seguidoresIg",    label: "Seguidores" },
    { key: "engajamento",     label: "Engajamento" },
    { key: "quemGerencia",    label: "Quem gerencia" },
    { key: "frequenciaAtual", label: "Frequência de posts" },
    { key: "melhorConteudo",  label: "Melhor conteúdo" },
    { key: "piorConteudo",    label: "Pior conteúdo" },
    { key: "jaFezAds",        label: "Já fez ADS?" },
    { key: "orcamentoAds",    label: "Orçamento ADS" },
    { key: "materialVisual",  label: "Material visual" },
  ]},
  { label: "05 · Concorrência", fields: [
    { key: "concorrentes",              label: "Concorrentes" },
    { key: "admiraNeles",               label: "O que admira neles" },
    { key: "naoQuerParecer",            label: "O que não quer parecer" },
    { key: "referenciasFora",           label: "Referências fora do nicho" },
    { key: "lacunaMercado",             label: "Lacuna do mercado" },
    { key: "posicionamento",            label: "Posicionamento desejado" },
    { key: "diferencialVsConcorrentes", label: "Diferencial vs. concorrentes" },
  ]},
  { label: "06 · Objetivos", fields: [
    { key: "objetivoPrincipal", label: "Objetivo principal" },
    { key: "outrosObjetivos",   label: "Outros objetivos" },
    { key: "metaSeguidores",    label: "Meta de seguidores" },
    { key: "metaVendas",        label: "Meta de vendas" },
    { key: "prazo",             label: "Prazo esperado" },
    { key: "sazonalidades",     label: "Sazonalidades" },
    { key: "sonho1Ano",         label: "Sonho em 1 ano" },
    { key: "maiorMedo",         label: "Maior medo" },
    { key: "sucessoParaVoce",   label: "O que é sucesso" },
  ]},
  { label: "07 · Tom e Estética", fields: [
    { key: "tresPalavras",      label: "3 palavras" },
    { key: "tomVoz",            label: "Tom de voz" },
    { key: "escalaFormal",      label: "Informal → Profissional", scale: true },
    { key: "escalaVisual",      label: "Colorido → Minimalista",  scale: true },
    { key: "coresAma",          label: "Cores que ama" },
    { key: "coresOdeia",        label: "Cores que odeia" },
    { key: "perfisRef",         label: "Perfis referência" },
    { key: "naoQuerNoConteudo", label: "O que não quer no conteúdo" },
    { key: "palavrasPode",      label: "Palavras que pode usar" },
    { key: "palavrasNunca",     label: "Palavras proibidas" },
  ]},
  { label: "08 · Experiência", fields: [
    { key: "jaTrabalhou",    label: "Já trabalhou com social media?" },
    { key: "oQueFuncionou",  label: "O que funcionou" },
    { key: "oQueFrustrou",   label: "O que frustrou" },
    { key: "expectativa",    label: "Expectativa" },
    { key: "feedbacks",      label: "Como prefere feedbacks" },
    { key: "disponibilidade",label: "Disponibilidade de materiais" },
    { key: "prazoAprovacao", label: "Prazo de aprovação" },
  ]},
];

export default async function BriefingLojaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const b = await getBriefingLojaById(id);
  if (!b) notFound();

  const C = { navy: "#253142", ouro: "#b89b5e", ouro2: "#ac8540", nude: "#a5948a", creme: "#f6f1ec", off: "#1d1d1b" };
  const row = b as Record<string, unknown>;

  const fmt = (d: unknown) =>
    new Date(d as string).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });

  const totalFilled = SECTIONS.flatMap(s => s.fields).filter(f => !!row[f.key]).length;
  const totalAll    = SECTIONS.flatMap(s => s.fields).length;

  return (
    <div style={{ minHeight: "100vh", background: C.creme, fontFamily: "system-ui,sans-serif" }}>
      <header style={{ background: C.navy }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "20px 40px", display: "flex", alignItems: "center", gap: 20 }}>
          <Link href="/admin/briefings-loja" style={{ border: "1px solid rgba(255,255,255,0.15)", color: C.nude, padding: "7px 16px", borderRadius: 6, fontSize: 11, textDecoration: "none", whiteSpace: "nowrap" }}>← Voltar</Link>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "Georgia,serif", fontSize: 22, fontWeight: 700, color: "#f7f8f3" }}>{(row.nomeMarca as string) || "Briefing sem nome"}</div>
            {!!row.nomeResponsavel && <div style={{ fontSize: 12, color: C.nude }}>{row.nomeResponsavel as string}</div>}
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <a href={`/api/briefings-loja/pdf?id=${id}`} style={{ display: "inline-block", border: `1px solid ${C.ouro}`, background: C.ouro, color: C.navy, padding: "5px 14px", borderRadius: 6, fontSize: 11, fontWeight: 600, textDecoration: "none", marginBottom: 6 }}>
              Baixar PDF
            </a>
            <div style={{ border: `1px solid rgba(184,155,94,0.35)`, color: C.ouro, padding: "4px 12px", borderRadius: 100, fontSize: 11, fontWeight: 600, marginBottom: 3 }}>
              {totalFilled}/{totalAll} campos
            </div>
            <div style={{ fontSize: 11, color: C.nude }}>{fmt(row.createdAt)}</div>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 40px 60px", display: "flex", flexDirection: "column", gap: 20 }}>
        {/* Destaques */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
          {[
            { label: "Instagram",  value: row.instagramArroba as string, gold: true },
            { label: "3 palavras", value: row.tresPalavras as string },
            { label: "Seguidores", value: row.seguidoresIg as string },
            { label: "Ticket médio", value: row.ticketMedio as string },
          ].filter(h => h.value).map(h => (
            <div key={h.label} style={{ background: "white", border: "1.5px solid rgba(37,49,66,0.1)", borderRadius: 10, padding: "14px 16px" }}>
              <div style={{ fontSize: 9.5, textTransform: "uppercase", letterSpacing: "1.3px", fontWeight: 600, color: C.nude, marginBottom: 3 }}>{h.label}</div>
              <div style={{ fontSize: 14, fontWeight: 600, color: h.gold ? C.ouro2 : C.navy, lineHeight: 1.3 }}>{h.value}</div>
            </div>
          ))}
        </div>

        {/* Seções */}
        {SECTIONS.map(sec => {
          const hasAny = sec.fields.some(f => !!row[f.key]);
          if (!hasAny) return null;
          return (
            <div key={sec.label} style={{ background: "white", border: "1px solid rgba(37,49,66,0.1)", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: C.navy, padding: "14px 20px", borderBottom: "1px solid rgba(37,49,66,0.07)", background: "rgba(37,49,66,0.02)" }}>
                {sec.label}
              </div>
              <div>
                {sec.fields.map(f => {
                  const v = row[f.key];
                  if (!v && v !== 0) return null;
                  return (
                    <div key={f.key} style={{ display: "grid", gridTemplateColumns: "180px 1fr", gap: 12, padding: "11px 20px", borderBottom: "1px solid rgba(37,49,66,0.05)" }}>
                      <span style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "1.2px", fontWeight: 600, color: C.nude, paddingTop: 1 }}>{f.label}</span>
                      {"scale" in f && f.scale ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          {[1,2,3,4,5].map(n => (
                            <span key={n} style={{ width: 9, height: 9, borderRadius: "50%", background: Number(v) >= n ? C.navy : "rgba(37,49,66,0.1)" }} />
                          ))}
                          <span style={{ fontSize: 11, color: C.nude, marginLeft: 4 }}>{String(v)}/5</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: 13, color: C.off, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{String(v)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </main>
    </div>
  );
}
