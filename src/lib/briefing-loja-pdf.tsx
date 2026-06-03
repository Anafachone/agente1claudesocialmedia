import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";

/* Mesma estrutura de seções/campos usada na tela de detalhe do admin. */
const SECTIONS: { label: string; fields: { key: string; label: string; scale?: boolean }[] }[] = [
  { label: "01 · Sobre a Marca", fields: [
    { key: "nomeMarca", label: "Nome da marca" },
    { key: "nomeResponsavel", label: "Responsável" },
    { key: "origemNome", label: "Origem do nome" },
    { key: "comoNasceu", label: "Como nasceu" },
    { key: "historiaPessoal", label: "História pessoal" },
    { key: "marcoImportante", label: "Maior marco" },
    { key: "marcaComoPersonagem", label: "Se fosse uma pessoa" },
    { key: "valorCentral", label: "Valor central" },
  ]},
  { label: "02 · Produto", fields: [
    { key: "produtosPrincipais", label: "Produtos" },
    { key: "carroChefe", label: "Carro-chefe" },
    { key: "dificuldadeVender", label: "Dificuldade de vender" },
    { key: "ticketMedio", label: "Ticket médio" },
    { key: "processoCriacao", label: "Processo / origem" },
    { key: "diferencialProduto", label: "Diferencial" },
    { key: "materiais", label: "Materiais" },
    { key: "lancamentos", label: "Lançamentos / coleções" },
  ]},
  { label: "03 · Público", fields: [
    { key: "quemECliente", label: "Quem é a cliente" },
    { key: "faixaEtaria", label: "Faixa etária" },
    { key: "ondeMora", label: "Onde mora" },
    { key: "poderAquisitivo", label: "Poder aquisitivo" },
    { key: "comoDescobre", label: "Como descobre" },
    { key: "motivacaoCompra", label: "Motivação de compra" },
    { key: "oQueElogia", label: "O que elogia" },
    { key: "oQueReclama", label: "O que reclama" },
    { key: "personaIdeal", label: "Persona ideal" },
    { key: "quemNaoE", label: "Quem NÃO é cliente" },
  ]},
  { label: "04 · Presença Digital", fields: [
    { key: "redesAtuais", label: "Redes que tem" },
    { key: "instagramArroba", label: "@ Instagram" },
    { key: "seguidoresIg", label: "Seguidores" },
    { key: "engajamento", label: "Engajamento" },
    { key: "quemGerencia", label: "Quem gerencia" },
    { key: "frequenciaAtual", label: "Frequência de posts" },
    { key: "melhorConteudo", label: "Melhor conteúdo" },
    { key: "piorConteudo", label: "Pior conteúdo" },
    { key: "jaFezAds", label: "Já fez ADS?" },
    { key: "orcamentoAds", label: "Orçamento ADS" },
    { key: "materialVisual", label: "Material visual" },
  ]},
  { label: "05 · Concorrência", fields: [
    { key: "concorrentes", label: "Concorrentes" },
    { key: "admiraNeles", label: "O que admira neles" },
    { key: "naoQuerParecer", label: "O que não quer parecer" },
    { key: "referenciasFora", label: "Referências fora do nicho" },
    { key: "lacunaMercado", label: "Lacuna do mercado" },
    { key: "posicionamento", label: "Posicionamento desejado" },
    { key: "diferencialVsConcorrentes", label: "Diferencial vs. concorrentes" },
  ]},
  { label: "06 · Objetivos", fields: [
    { key: "objetivoPrincipal", label: "Objetivo principal" },
    { key: "outrosObjetivos", label: "Outros objetivos" },
    { key: "metaSeguidores", label: "Meta de seguidores" },
    { key: "metaVendas", label: "Meta de vendas" },
    { key: "prazo", label: "Prazo esperado" },
    { key: "sazonalidades", label: "Sazonalidades" },
    { key: "sonho1Ano", label: "Sonho em 1 ano" },
    { key: "maiorMedo", label: "Maior medo" },
    { key: "sucessoParaVoce", label: "O que é sucesso" },
  ]},
  { label: "07 · Tom e Estética", fields: [
    { key: "tresPalavras", label: "3 palavras" },
    { key: "tomVoz", label: "Tom de voz" },
    { key: "escalaFormal", label: "Informal → Profissional", scale: true },
    { key: "escalaVisual", label: "Colorido → Minimalista", scale: true },
    { key: "coresAma", label: "Cores que ama" },
    { key: "coresOdeia", label: "Cores que odeia" },
    { key: "perfisRef", label: "Perfis referência" },
    { key: "naoQuerNoConteudo", label: "O que não quer no conteúdo" },
    { key: "palavrasPode", label: "Palavras que pode usar" },
    { key: "palavrasNunca", label: "Palavras proibidas" },
  ]},
  { label: "08 · Experiência", fields: [
    { key: "jaTrabalhou", label: "Já trabalhou com social media?" },
    { key: "oQueFuncionou", label: "O que funcionou" },
    { key: "oQueFrustrou", label: "O que frustrou" },
    { key: "expectativa", label: "Expectativa" },
    { key: "feedbacks", label: "Como prefere feedbacks" },
    { key: "disponibilidade", label: "Disponibilidade de materiais" },
    { key: "prazoAprovacao", label: "Prazo de aprovação" },
  ]},
];

const C = { navy: "#253142", ouro: "#ac8540", nude: "#8a7d72", off: "#1d1d1b", line: "#e7ddd3" };

const s = StyleSheet.create({
  page: { paddingTop: 46, paddingBottom: 50, paddingHorizontal: 46, fontSize: 10, color: C.off, fontFamily: "Helvetica" },
  brand: { fontSize: 9, letterSpacing: 2, color: C.ouro, fontFamily: "Helvetica-Bold" },
  brandSub: { fontSize: 7.5, letterSpacing: 1.5, color: C.nude, marginTop: 2 },
  title: { fontSize: 22, color: C.navy, fontFamily: "Helvetica-Bold", marginTop: 14 },
  resp: { fontSize: 11, color: C.nude, marginTop: 2 },
  meta: { fontSize: 8.5, color: C.nude, marginTop: 6 },
  rule: { borderBottomWidth: 1.5, borderBottomColor: C.ouro, marginTop: 12, marginBottom: 8, width: 60 },
  secTitle: { fontSize: 11, color: C.navy, fontFamily: "Helvetica-Bold", marginTop: 16, marginBottom: 6 },
  row: { flexDirection: "row", paddingVertical: 4, borderBottomWidth: 0.5, borderBottomColor: C.line },
  fieldLabel: { width: 130, fontSize: 8, color: C.nude, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  fieldValue: { flex: 1, fontSize: 9.5, color: C.off, lineHeight: 1.4 },
  footer: { position: "absolute", bottom: 24, left: 46, right: 46, flexDirection: "row", justifyContent: "space-between", fontSize: 7.5, color: C.nude, borderTopWidth: 0.5, borderTopColor: C.line, paddingTop: 6 },
});

function fmtDate(d: unknown) {
  if (!d) return "";
  return new Date(d as string).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}

export function BriefingLojaPdf({ data }: { data: Record<string, unknown> }) {
  const nome = (data.nomeMarca as string) || "Briefing sem nome";
  const totalFilled = SECTIONS.flatMap((x) => x.fields).filter((f) => !!data[f.key]).length;
  const totalAll = SECTIONS.flatMap((x) => x.fields).length;

  return (
    <Document title={`Briefing — ${nome}`} author="Ana Fachone Marketing">
      <Page size="A4" style={s.page}>
        <Text style={s.brand}>ANA FACHONE</Text>
        <Text style={s.brandSub}>BRIEFING · LOJA DE PRODUTO</Text>
        <View style={s.rule} />
        <Text style={s.title}>{nome}</Text>
        {!!data.nomeResponsavel && <Text style={s.resp}>{data.nomeResponsavel as string}</Text>}
        <Text style={s.meta}>
          {totalFilled}/{totalAll} campos preenchidos{data.createdAt ? `  ·  ${fmtDate(data.createdAt)}` : ""}
        </Text>

        {SECTIONS.map((sec) => {
          const filled = sec.fields.filter((f) => data[f.key] !== undefined && data[f.key] !== "" && data[f.key] !== null);
          if (filled.length === 0) return null;
          return (
            <View key={sec.label} wrap={false}>
              <Text style={s.secTitle}>{sec.label}</Text>
              {filled.map((f) => {
                const v = data[f.key];
                const display = f.scale ? `${String(v)}/5` : String(v);
                return (
                  <View key={f.key} style={s.row} wrap={false}>
                    <Text style={s.fieldLabel}>{f.label}</Text>
                    <Text style={s.fieldValue}>{display}</Text>
                  </View>
                );
              })}
            </View>
          );
        })}

        <View style={s.footer} fixed>
          <Text>Ana Fachone · Marketing Digital</Text>
          <Text>Documento confidencial</Text>
        </View>
      </Page>
    </Document>
  );
}
