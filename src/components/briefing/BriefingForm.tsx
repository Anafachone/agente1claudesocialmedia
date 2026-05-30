"use client";

import { useState } from "react";

const NAVY = "#253142";
const GOLD = "#B89B5E";
const CREAM = "#F6F1EC";
const NUDE = "#A5948A";

const SECTIONS = [
  {
    id: "s1", tab: "01 · História",
    intro: "A primeira coisa que quero saber não é sobre o produto — é sobre o passado do negócio.",
    questions: [
      { key: "nome", label: "Nome do cliente / marca", type: "input", placeholder: "Nome completo ou nome fantasia" },
      { key: "segmento", label: "Segmento / nicho", type: "input", placeholder: "Ex: clínica estética, moda feminina..." },
      { key: "origem", label: "Como o negócio começou e por quê?", type: "textarea", hint: "Deixe o cliente contar. Não interrompa." },
      { key: "tentativas", label: "O que já foi tentado e não funcionou?", type: "textarea", hint: "Campanhas, estratégias, plataformas anteriores." },
      { key: "desafios", label: "Quais desafios enfrentaram para chegar onde estão?", type: "textarea" },
      { key: "historia", label: "Existe alguma história marcante por trás da marca?", type: "textarea", hint: "Um cliente que mudou tudo, uma crise superada." },
    ],
  },
  {
    id: "s2", tab: "02 · Diferencial",
    intro: "O diferencial real está nas histórias que o cliente conta quando você pergunta do jeito certo.",
    questions: [
      { key: "ex_atendimento", label: "Exemplo de atendimento que um concorrente nunca faria", type: "textarea" },
      { key: "indicacao", label: "O que clientes mencionam quando te indicam?", type: "textarea" },
      { key: "unico", label: "O que você faz que nunca viu no seu nicho?", type: "textarea" },
      { key: "orgulho", label: "Momento que mais se orgulha com um cliente", type: "textarea" },
      { key: "tom", label: "Tom de voz da marca", type: "chips", options: ["Sofisticado","Próximo","Educativo","Descontraído","Inspirador","Direto","Emocional","Técnico"] },
    ],
  },
  {
    id: "s3", tab: "03 · Público",
    intro: "O que passa pela cabeça do consumidor no momento em que ele decide comprar — ou não.",
    questions: [
      { key: "cliente_ideal", label: "Descreva seu cliente ideal como uma pessoa real", type: "textarea", hint: "Nome fictício, idade, rotina, fim de semana." },
      { key: "gatilho", label: "O que leva alguém a buscar seu produto/serviço?", type: "textarea", hint: "O gatilho emocional ou prático." },
      { key: "avalia", label: "O que avalia antes de comprar de você?", type: "textarea" },
      { key: "objecoes", label: "Frases que usam para justificar o NÃO", type: "textarea", hint: "Objeções reais que você já escutou." },
      { key: "retorno", label: "O que faz esse cliente voltar ou indicar?", type: "textarea" },
    ],
  },
  {
    id: "s4", tab: "04 · Presença Digital",
    intro: "Não o que o cliente acha que tem — o que de fato existe e como está performando.",
    questions: [
      { key: "redes", label: "Redes sociais que usa hoje", type: "chips", options: ["Instagram","Facebook","TikTok","LinkedIn","Pinterest","YouTube","WhatsApp","Google Meu Negócio"] },
      { key: "melhor", label: "Plataforma que traz mais resultado hoje", type: "input", placeholder: "Instagram, indicação, Google..." },
      { key: "site", label: "Tem site ou e-commerce?", type: "input", placeholder: "URL ou 'não tem'" },
      { key: "trafego", label: "Já investiu em tráfego pago? Como foi?", type: "textarea" },
      { key: "problema", label: "Maior problema da presença digital atual", type: "textarea" },
    ],
  },
  {
    id: "s5", tab: "05 · Concorrência",
    intro: "Entender o mercado é para posicionar onde nenhum concorrente está.",
    questions: [
      { key: "concorrentes", label: "2 ou 3 concorrentes que admira", type: "textarea" },
      { key: "eles_fazem", label: "O que eles fazem que você não faz?", type: "textarea" },
      { key: "eu_faco", label: "O que você faz que eles não fazem?", type: "textarea" },
      { key: "posicionamento", label: "Como quer ser percebido no mercado?", type: "chips", options: ["Mais premium","Mais acessível","Mais especializado","Mais humano","Pioneiro","Mais confiável","Mais moderno"] },
    ],
  },
  {
    id: "s6", tab: "06 · Objetivos",
    intro: "O que seria um mês bem-sucedido — com números e prazos reais.",
    questions: [
      { key: "resultado_90d", label: "Resultado concreto nos próximos 90 dias", type: "textarea", hint: "Peça número. 'Mais vendas' não é resposta." },
      { key: "mes_sucesso", label: "O que seria um mês bem-sucedido?", type: "textarea" },
      { key: "agencia", label: "Já trabalhou com social media ou agência?", type: "input", placeholder: "Sim / Não — se sim, por que saiu?" },
      { key: "orcamento", label: "Investimento disponível por mês (mídia paga)", type: "input", placeholder: "R$ ___" },
      { key: "obs", label: "Observações finais", type: "textarea" },
    ],
  },
];

type DataMap = Record<string, string>;
type ChipsMap = Record<string, string[]>;

interface Question {
  key: string;
  label: string;
  type: string;
  placeholder?: string;
  hint?: string;
  options?: string[];
}

function printPDF(data: DataMap) {
  if (typeof window === "undefined") return;
  const win = window.open("", "_blank");
  if (!win) return;
  const date = new Date().toLocaleDateString("pt-BR");
  const clientName = data["nome"] || "Cliente";
  let body = "";
  SECTIONS.forEach(sec => {
    body += `<div class="section-block"><div class="section-title">${sec.tab}</div>`;
    (sec.questions as Question[]).forEach(q => {
      const val = data[q.key] || "";
      body += `<div class="q-wrap">
        <div class="q-label">${q.label}</div>
        ${q.hint ? `<div class="q-hint">${q.hint}</div>` : ""}
        <div class="q-answer">${val || "—"}</div>
      </div>`;
    });
    body += `</div>`;
  });
  win.document.write(`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<title>Briefing — ${clientName}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Segoe UI',sans-serif;background:#F6F1EC;color:#1D1D1B}
.page{max-width:780px;margin:0 auto;padding:48px}
.header{background:#253142;border-radius:12px;padding:28px 32px;margin-bottom:36px;display:flex;align-items:center;gap:20px}
.header h1{font-size:22px;color:#B89B5E;letter-spacing:3px;text-transform:uppercase}
.header p{font-size:10px;letter-spacing:4px;color:#B89B5E88;text-transform:uppercase;margin-top:4px}
.header-badge{margin-left:auto;background:#B89B5E22;border:1px solid #B89B5E44;border-radius:20px;padding:6px 16px;color:#B89B5E;font-size:10px;letter-spacing:2px;text-transform:uppercase;white-space:nowrap}
.meta{display:flex;justify-content:space-between;font-size:11px;color:#A5948A;margin-bottom:32px;letter-spacing:1px}
.section-block{margin-bottom:36px;break-inside:avoid}
.section-title{font-size:10px;letter-spacing:3px;text-transform:uppercase;color:#B89B5E;border-bottom:1px solid #B89B5E44;padding-bottom:8px;margin-bottom:20px}
.q-wrap{margin-bottom:18px}
.q-label{font-size:10px;color:#B89B5E;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px}
.q-hint{font-size:10px;color:#A5948A;font-style:italic;margin-bottom:4px}
.q-answer{font-size:12px;color:#253142;background:#fff;border-left:3px solid #B89B5E;padding:10px 14px;border-radius:0 6px 6px 0;line-height:1.7;min-height:36px}
.footer{border-top:1px solid #B89B5E44;padding-top:16px;text-align:center;font-size:10px;color:#A5948A;letter-spacing:2px;text-transform:uppercase;margin-top:48px}
@media print{body{background:white}.page{padding:24px}.section-block{break-inside:avoid}}
</style></head><body>
<div class="page">
  <div class="header">
    <div>
      <h1>Ana Fachone</h1>
      <p>Marketing Digital</p>
    </div>
    <div class="header-badge">Briefing de Cliente</div>
  </div>
  <div class="meta">
    <span>Cliente: <strong style="color:#253142">${clientName}</strong></span>
    <span>Data: ${date}</span>
  </div>
  ${body}
  <div class="footer">Ana Fachone Marketing Digital</div>
</div>
<script>window.onload=function(){window.print()}<\/script>
</body></html>`);
  win.document.close();
}

export default function BriefingForm() {
  const [current, setCurrent] = useState(0);
  const [data, setData] = useState<DataMap>({});
  const [chips, setChips] = useState<ChipsMap>({});
  const [notionStatus, setNotionStatus] = useState<null | "loading" | "success" | "error">(null);
  const [notionMsg, setNotionMsg] = useState("");
  const [notionUrl, setNotionUrl] = useState("");
  const [showConfig, setShowConfig] = useState(false);
  const [dbId, setDbId] = useState("");

  const set = (key: string, val: string) => setData((d: DataMap) => ({ ...d, [key]: val }));

  const toggleChip = (key: string, opt: string) => {
    setChips((c: ChipsMap) => {
      const prev = c[key] || [];
      const next = prev.includes(opt) ? prev.filter((x: string) => x !== opt) : [...prev, opt];
      set(key, next.join(", "));
      return { ...c, [key]: next };
    });
  };

  const filledCount = Object.values(data).filter((v): v is string => typeof v === "string" && v.trim().length > 0).length;
  const totalQuestions = SECTIONS.reduce((a, s) => a + s.questions.length, 0);

  const sendToNotion = async () => {
    if (!data.nome) {
      setNotionMsg("Preencha ao menos o nome do cliente antes de enviar.");
      setNotionStatus("error");
      return;
    }
    setNotionStatus("loading");
    setNotionMsg("Enviando para o Notion…");
    setNotionUrl("");

    const date = new Date().toLocaleDateString("pt-BR");
    let summary = "";
    SECTIONS.forEach(sec => {
      summary += `\n### ${sec.tab}\n`;
      sec.questions.forEach(q => {
        summary += `- **${q.label}**: ${data[q.key] || "—"}\n`;
      });
    });

    try {
      const res = await fetch("/api/notion/briefing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: `Briefing — ${data.nome} (${date})`,
          summary,
          dbId: dbId || undefined,
        }),
      });
      const result = await res.json();
      if (result.success) {
        setNotionStatus("success");
        setNotionMsg(result.message || "Salvo no Notion com sucesso!");
        setNotionUrl(result.url || "");
      } else {
        setNotionStatus("error");
        setNotionMsg(result.message || "Erro ao enviar para o Notion.");
      }
    } catch (e: unknown) {
      setNotionStatus("error");
      setNotionMsg("Erro de conexão: " + (e instanceof Error ? e.message : "desconhecido"));
    }
  };

  const sec = SECTIONS[current];

  return (
    <div style={{ fontFamily: "sans-serif", background: CREAM, borderRadius: 16, overflow: "hidden", border: `1px solid ${GOLD}44` }}>

      {/* Header */}
      <div style={{ background: NAVY, padding: "16px 20px", display: "flex", alignItems: "center", gap: 12 }}>
        <svg width="38" height="38" viewBox="0 0 90 90" fill="none">
          <path d="M45 6 A39 39 0 1 1 84 54" stroke={GOLD} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <text x="6" y="70" fontFamily="Georgia,serif" fontSize="56" fill={GOLD}>A</text>
          <line x1="38" y1="14" x2="38" y2="76" stroke={GOLD} strokeWidth="0.9" opacity="0.4"/>
          <text x="40" y="64" fontFamily="Georgia,serif" fontSize="40" fill={GOLD}>F</text>
          <circle cx="27" cy="66" r="4.5" fill={GOLD}/>
        </svg>
        <div style={{ width: 1, height: 28, background: GOLD, opacity: 0.4 }}/>
        <div>
          <div style={{ fontFamily: "Georgia,serif", fontSize: 13, color: GOLD, letterSpacing: 3, textTransform: "uppercase" }}>Ana Fachone</div>
          <div style={{ fontSize: 8, letterSpacing: 3, color: `${GOLD}77`, textTransform: "uppercase", marginTop: 1 }}>Marketing Digital</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ background: `${GOLD}22`, border: `1px solid ${GOLD}44`, borderRadius: 20, padding: "3px 10px", color: GOLD, fontSize: 9, letterSpacing: 1 }}>
            {filledCount}/{totalQuestions} campos
          </div>
          <button onClick={() => setShowConfig((s: boolean) => !s)}
            style={{ background: "none", border: `1px solid ${GOLD}44`, borderRadius: 6, padding: "4px 8px", color: GOLD, fontSize: 9, cursor: "pointer", letterSpacing: 1 }}>
            ⚙ Notion
          </button>
        </div>
      </div>

      {/* Notion config panel */}
      {showConfig && (
        <div style={{ background: "#1C2738", padding: "12px 20px", borderBottom: `1px solid ${GOLD}33` }}>
          <div style={{ fontSize: 9, color: GOLD, letterSpacing: 2, textTransform: "uppercase", marginBottom: 6 }}>ID do banco de dados (opcional)</div>
          <input value={dbId} onChange={(e: { target: { value: string } }) => setDbId(e.target.value)}
            placeholder="Cole o Database ID do Notion aqui"
            style={{ width: "100%", background: "#253142", border: `1px solid ${GOLD}44`, borderRadius: 6, padding: "7px 10px", fontSize: 11, color: "#fff", fontFamily: "sans-serif", outline: "none" }}/>
          <div style={{ fontSize: 9, color: `${GOLD}77`, marginTop: 6, lineHeight: 1.6 }}>
            Deixe em branco para criar apenas a página.<br/>
            Com ID: também adiciona uma linha no banco &quot;Briefings&quot;.
          </div>
        </div>
      )}

      {/* Progress bar */}
      <div style={{ background: NAVY, padding: "0 20px 12px", display: "flex", gap: 3 }}>
        {SECTIONS.map((_, i) => (
          <div key={i} onClick={() => setCurrent(i)} style={{ flex: 1, height: 3, borderRadius: 2, cursor: "pointer",
            background: i < current ? GOLD : i === current ? `${GOLD}88` : `${GOLD}22`, transition: "background .3s" }}/>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", background: "#EDE8E0", borderBottom: `1px solid ${GOLD}33`, overflowX: "auto" }}>
        {SECTIONS.map((s, i) => (
          <button key={i} onClick={() => setCurrent(i)} style={{
            padding: "9px 11px", fontSize: 8, letterSpacing: 1.5, textTransform: "uppercase",
            color: current === i ? NAVY : NUDE, cursor: "pointer", background: "none", border: "none",
            borderBottom: current === i ? `2px solid ${GOLD}` : "2px solid transparent",
            fontWeight: current === i ? 700 : 400, whiteSpace: "nowrap", fontFamily: "sans-serif"
          }}>{s.tab}</button>
        ))}
      </div>

      {/* Body */}
      <div style={{ padding: "18px 20px 20px" }}>
        <div style={{ background: NAVY, borderRadius: 8, padding: "10px 14px", marginBottom: 18 }}>
          <p style={{ color: GOLD, fontSize: 11, fontStyle: "italic", lineHeight: 1.7 }}>{sec.intro}</p>
        </div>

        {(sec.questions as Question[]).map((q, qi) => (
          <div key={qi}>
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 9, letterSpacing: 2, textTransform: "uppercase", color: GOLD, marginBottom: 4, display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ background: NAVY, color: GOLD, width: 15, height: 15, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 8, flexShrink: 0 }}>{qi+1}</span>
                {q.label}
              </div>
              {q.hint && <div style={{ fontSize: 10, color: NUDE, marginBottom: 4, fontStyle: "italic" }}>⬡ {q.hint}</div>}

              {q.type === "input" && (
                <input value={data[q.key] || ""} onChange={(e: { target: { value: string } }) => set(q.key, e.target.value)}
                  placeholder={q.placeholder || ""}
                  style={{ width: "100%", background: "#fff", border: `1px solid ${GOLD}44`, borderRadius: 6, padding: "7px 10px", fontSize: 12, color: NAVY, fontFamily: "sans-serif", outline: "none" }}/>
              )}
              {q.type === "textarea" && (
                <textarea value={data[q.key] || ""} onChange={(e: { target: { value: string } }) => set(q.key, e.target.value)}
                  placeholder={q.placeholder || ""}
                  rows={3}
                  style={{ width: "100%", background: "#fff", border: `1px solid ${GOLD}44`, borderRadius: 6, padding: "7px 10px", fontSize: 12, color: NAVY, fontFamily: "sans-serif", outline: "none", resize: "vertical" }}/>
              )}
              {q.type === "chips" && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
                  {q.options?.map(opt => {
                    const sel = (chips[q.key] || []).includes(opt);
                    return (
                      <button key={opt} onClick={() => toggleChip(q.key, opt)}
                        style={{ padding: "5px 11px", border: `1px solid ${sel ? NAVY : GOLD}44`, borderRadius: 20, fontSize: 10,
                          color: sel ? GOLD : NUDE, background: sel ? NAVY : "#fff", cursor: "pointer", fontFamily: "sans-serif" }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {qi < sec.questions.length - 1 && <div style={{ borderTop: `1px solid ${GOLD}22`, marginBottom: 14 }}/>}
          </div>
        ))}
      </div>

      {/* Notion status */}
      {notionStatus && (
        <div style={{ margin: "0 20px 12px", padding: "10px 14px", borderRadius: 8,
          background: notionStatus === "success" ? "#1a3a2a" : notionStatus === "error" ? "#3a1a1a" : "#1C2738",
          border: `1px solid ${notionStatus === "success" ? "#4CAF50" : notionStatus === "error" ? "#e57373" : GOLD}44`,
          display: "flex", alignItems: "center", gap: 10 }}>
          {notionStatus === "loading" && (
            <div style={{ width: 14, height: 14, border: `2px solid ${GOLD}44`, borderTop: `2px solid ${GOLD}`, borderRadius: "50%", animation: "spin 1s linear infinite", flexShrink: 0 }}/>
          )}
          {notionStatus === "success" && <span style={{ color: "#4CAF50", fontSize: 14 }}>✓</span>}
          {notionStatus === "error" && <span style={{ color: "#e57373", fontSize: 14 }}>✕</span>}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: notionStatus === "success" ? "#4CAF50" : notionStatus === "error" ? "#e57373" : GOLD, lineHeight: 1.5 }}>
              {notionMsg}
            </div>
            {notionUrl && (
              <a href={notionUrl} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: 10, color: GOLD, textDecoration: "underline", display: "block", marginTop: 4 }}>
                Abrir no Notion →
              </a>
            )}
          </div>
        </div>
      )}

      {/* Nav */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 20px", borderTop: `1px solid ${GOLD}22`, background: "#EDE8E0", gap: 6, flexWrap: "wrap" }}>
        <button onClick={() => setCurrent((c: number) => Math.max(0, c - 1))} disabled={current === 0}
          style={{ background: "none", border: `1px solid ${GOLD}`, color: NAVY, padding: "7px 12px", fontSize: 8, letterSpacing: 2, textTransform: "uppercase",
            cursor: current === 0 ? "default" : "pointer", borderRadius: 4, opacity: current === 0 ? 0.3 : 1, fontFamily: "sans-serif" }}>
          ← Anterior
        </button>

        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => printPDF(data)}
            style={{ background: `${GOLD}22`, border: `1px solid ${GOLD}`, color: NAVY, padding: "7px 12px", fontSize: 8, letterSpacing: 2,
              textTransform: "uppercase", cursor: "pointer", borderRadius: 4, fontFamily: "sans-serif" }}>
            PDF ↓
          </button>
          <button onClick={sendToNotion} disabled={notionStatus === "loading"}
            style={{ background: notionStatus === "loading" ? `${NAVY}88` : NAVY, border: `1px solid ${GOLD}44`, color: GOLD, padding: "7px 14px", fontSize: 8, letterSpacing: 2,
              textTransform: "uppercase", cursor: notionStatus === "loading" ? "wait" : "pointer", borderRadius: 4, fontFamily: "sans-serif",
              display: "flex", alignItems: "center", gap: 6 }}>
            {notionStatus === "loading" ? "Enviando…" : "Salvar no Notion"}
          </button>
        </div>

        {current < SECTIONS.length - 1 ? (
          <button onClick={() => setCurrent((c: number) => c + 1)}
            style={{ background: NAVY, border: `1px solid ${GOLD}44`, color: GOLD, padding: "7px 12px", fontSize: 8, letterSpacing: 2,
              textTransform: "uppercase", cursor: "pointer", borderRadius: 4, fontFamily: "sans-serif" }}>
            Próxima →
          </button>
        ) : (
          <button onClick={sendToNotion} disabled={notionStatus === "loading"}
            style={{ background: GOLD, border: "none", color: NAVY, padding: "8px 16px", fontSize: 8, letterSpacing: 2,
              textTransform: "uppercase", cursor: "pointer", borderRadius: 4, fontFamily: "sans-serif", fontWeight: 700 }}>
            Finalizar ✓
          </button>
        )}
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}
