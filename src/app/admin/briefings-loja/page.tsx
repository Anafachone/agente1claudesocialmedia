import { getAllBriefingsLoja } from "@/lib/briefing-loja-actions";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminBriefingsLojaPage() {
  const briefings = await getAllBriefingsLoja();

  const fmt = (d: unknown) =>
    new Date(d as string).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });

  const C = { navy: "#253142", ouro: "#b89b5e", ouro2: "#ac8540", nude: "#a5948a", creme: "#f6f1ec" };

  return (
    <div style={{ minHeight: "100vh", background: C.creme, fontFamily: "system-ui,sans-serif" }}>
      <header style={{ background: C.navy }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 40px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 38, height: 38, border: `1.5px solid ${C.ouro}`, borderRadius: 6, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: C.ouro }}>AF</div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#f7f8f3", letterSpacing: "2.5px" }}>ANA FACHONE</div>
              <div style={{ fontSize: 9, color: C.nude, letterSpacing: "2px", marginTop: 1 }}>BRIEFINGS · LOJA DE PRODUTO</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ border: `1px solid rgba(184,155,94,0.35)`, color: C.ouro, padding: "5px 14px", borderRadius: 100, fontSize: 11, fontWeight: 600 }}>
              {briefings.length} briefing{briefings.length !== 1 ? "s" : ""}
            </span>
            <Link href="/admin" style={{ border: "1px solid rgba(255,255,255,0.15)", color: C.nude, padding: "6px 16px", borderRadius: 6, fontSize: 11, textDecoration: "none" }}>
              ← Voltar ao painel
            </Link>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1100, margin: "0 auto", padding: "36px 40px" }}>
        {briefings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 0", fontSize: 14, color: C.nude }}>
            Nenhum briefing recebido ainda.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16 }}>
            {briefings.map((b) => (
              <Link key={b.id as string} href={`/admin/briefings-loja/${b.id}`} style={{ textDecoration: "none" }}>
                <div style={{ background: "white", border: "1.5px solid rgba(37,49,66,0.1)", borderRadius: 12, padding: "22px 24px", display: "flex", flexDirection: "column", gap: 8, transition: "border-color 0.18s", cursor: "pointer" }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 11, color: C.nude }}>{fmt(b.createdAt)}</div>
                      {!!b.instagramArroba && <div style={{ fontSize: 11, color: C.ouro2, fontWeight: 500 }}>{b.instagramArroba as string}</div>}
                    </div>
                    <span style={{ fontSize: 14, color: C.nude }}>→</span>
                  </div>
                  <div style={{ fontFamily: "Georgia,serif", fontSize: 20, fontWeight: 700, color: C.navy }}>{(b.nomeMarca as string) || "Marca sem nome"}</div>
                  {!!b.nomeResponsavel && <div style={{ fontSize: 12.5, color: C.nude }}>{b.nomeResponsavel as string}</div>}
                  {!!b.tresPalavras && (
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 4 }}>
                      {(b.tresPalavras as string).split(",").map((p: string) => (
                        <span key={p} style={{ background: "rgba(37,49,66,0.06)", color: C.navy, padding: "3px 10px", borderRadius: 100, fontSize: 11 }}>{p.trim()}</span>
                      ))}
                    </div>
                  )}
                  {!!b.objetivoPrincipal && (
                    <p style={{ fontSize: 12, color: C.nude, fontStyle: "italic", lineHeight: 1.5, borderTop: "1px solid rgba(37,49,66,0.07)", paddingTop: 10, marginTop: 4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" as const }}>
                      &ldquo;{b.objetivoPrincipal as string}&rdquo;
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
