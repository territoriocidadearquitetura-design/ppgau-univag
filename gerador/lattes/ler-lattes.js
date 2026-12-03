// Lê os currículos Lattes salvos em texto (página pública busca-cv-lattes.cnpq.br, seções expandidas) e gera
// os dados do site: produção dos docentes (PLAT), projetos (PROJ), artigos e trabalhos desde 2025 (FICHA_2025)
// e a produção dos pós-doutorandos, discentes e egressos encontrada nos currículos (PESSOAS.ob).
// Uso: node ler-lattes.js <pasta com <id>.txt> <pasta do portal PPGAU-DADOS> <pasta de saída (gerador/lattes)>
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const [DIR, SRC, OUT] = process.argv.slice(2).map(p => path.resolve(p));
const DATA = process.env.DATA_LATTES || new Date().toLocaleDateString("pt-BR", { timeZone: "America/Cuiaba" });

// ---------- dados atuais do portal ----------
const ctx = { console, window: {}, document: { getElementById: () => null, addEventListener() {} }, location: { hash: "" } };
vm.createContext(ctx);
for (const f of ["questoes", "ficha", "emdados", "fichas", "impacto", "pessoas", "historia", "projlattes", "prodlattes", "prod"])
  vm.runInContext(fs.readFileSync(path.join(SRC, f + ".js"), "utf8"), ctx, { filename: f + ".js" });
const D = n => vm.runInContext(n, ctx);
const BASE = D("BASE"), PLAT0 = D("PLAT"), PROJ0 = D("PROJ"), FICHA_2025 = D("FICHA_2025"), PESSOAS = D("PESSOAS");

const semAc = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const nT = s => semAc(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const LIG = new Set(["de", "da", "do", "das", "dos", "e"]);
const idDe = u => (String(u).match(/(\d{16})/) || [])[1];

// ---------- leitura de um currículo ----------
const CAT_TIT = [
  [/^ARTIGOS COMPLETOS/, "art"], [/^ARTIGOS ACEITOS/, "acei"], [/^LIVROS PUBLICADOS/, "liv"], [/^CAP[IÍ]TULOS DE LIVROS/, "cap"],
  [/^TRABALHOS COMPLETOS PUBLICADOS/, "tc"], [/^RESUMOS EXPANDIDOS/, "rex"], [/^RESUMOS PUBLICADOS/, "res"], [/^APRESENTA[CÇ][OÕ]ES DE TRABALHO/, "apr"],
  [/^TEXTOS EM JORNAIS/, "jor"], [/^PREF[AÁ]CIOS/, "out"], [/^OUTRAS PRODU[CÇ][OÕ]ES BIBLIOGR/, "out"],
  [/^ASSESSORIA E CONSULTORIA/, "ass"], [/^TRABALHOS T[EÉ]CNICOS/, "tt"], [/^CURSOS DE CURTA/, "cur"], [/^DESENVOLVIMENTO DE MATERIAL/, "did"],
  [/^EDITORA[CÇ][AÃ]O/, "edi"], [/^RELAT[OÓ]RIOS? DE PESQUISA/, "rel"], [/^ENTREVISTAS/, "mid"], [/^PROGRAMAS? DE R[AÁ]DIO/, "mid"], [/^REDES SOCIAIS/, "web"],
  [/^PROGRAMAS? DE COMPUTADOR/, "sw"], [/^PATENTES?$/i, "pat"], [/^PRODUTOS TECNOL/, "dem"], [/^PROCESSOS E T[EÉ]CNICAS/, "dem"],
  [/^DEMAIS TIPOS DE PRODU/, "dem*"], [/^OUTRAS PRODU[CÇ][OÕ]ES T[EÉ]CNICAS/, "dem*"], [/^DEMAIS TRABALHOS/, "dem*"],
  [/^(M[UÚ]SICA|ARTES |OUTRAS PRODU[CÇ][OÕ]ES ART|PRODU[CÇ][AÃ]O ART)/, null], [/^CITA[CÇ][OÕ]ES$/, null], [/^TECNOLOGIAS, ESTUDO DIRIGIDO/, null]
];
// "Demais tipos": a categoria sai do tipo entre parênteses no fim da referência.
const catDemais = r => {
  const t = (r.match(/\(([^()]*)\)\.?\s*$/) || [])[1] || "";
  if (/^Cursos de Curta/i.test(t)) return "cur";
  if (/^Editora/i.test(t)) return "edi";
  if (/^Relat[óo]rio/i.test(t)) return "rel";
  if (/material did[áa]tico/i.test(t)) return "did";
  if (/Programa de r[áa]dio|Entrevista|Mesa redonda/i.test(t)) return "mid";
  if (/^Projeto\b/i.test(t)) return "prj";
  if (/parecer|comiss[ãa]o|comit[êe]|avalia|consultoria|assessoria/i.test(t)) return "ass";
  return "dem";
};
const FIM_PROD = /^(Inova[çc][ãa]o|Educa[çc][ãa]o e Populariza[çc][ãa]o de C & T|Eventos|Orienta[çc][õo]es|Bancas|Outras informa[çc][õo]es relevantes)$/;
const IGNORA = /^(Tipo de produ[çc][ãa]o|Todos|Produ[çc][ãa]o Bibliogr[áa]fica( \(\d+\))?|Produ[çc][ãa]o T[ée]cnica( \(\d+\))?|Produ[çc][ãa]o Art[íi]stica.*|Limpar filtros|Ordenar artigos por:|Ordem cronol[óo]gica|Mais relevantes|N[úu]mero de cita[çc][õo]es.*|Primeiro Autor|Impacto JCR|Resumo de cita[çc][õo]es por base|Base\t.*|Patente|Patentes|Programa de computador.*|Google Scholar|Web of Science|Scopus|SciELO)$/;

// Texto gravado no Lattes com acentuação quebrada ("AnÃ¡lise"): volta para UTF-8.
const desfaz = s => /Ã[\u0080-\u00bf]|Ã[¡-¿]/.test(s) ? (() => { try { const t = Buffer.from(s, "latin1").toString("utf8"); return /\ufffd/.test(t) ? s : t; } catch (e) { return s; } })() : s;
function anoDe(r) {
  const s = r.replace(/\([^()]*\)\.?\s*$/, "");
  const m = [...s.matchAll(/(^|[^0-9])((?:19[5-9]|20[0-2])\d)(?![0-9])/g)].filter(x => !/\b[pv]\.\s*$/i.test(s.slice(Math.max(0, x.index - 3), x.index + x[1].length)));
  return m.length ? +m[m.length - 1][2] : 0;
}

function lerCV(txt) {
  const L = txt.split("\n").map(s => s.replace(/\s+$/, ""));
  const nome = L[L.indexOf("NOME") + 1].trim();
  const ic = L.indexOf("NOME EM CITAÇÕES BIBLIOGRÁFICAS");
  const cit = ic >= 0 ? L[ic + 1].split(";").map(s => s.trim()).filter(Boolean) : [];
  const id = idDe(L.find(l => /^URL:/.test(l)) || "");
  // produção
  const itens = [];
  const i0 = L.indexOf("Produções");
  if (i0 >= 0) {
    let cat = null, buf = [];
    const fecha = () => {
      const r = desfaz(buf.join(" ")).replace(/\s+/g, " ").replace(/Cita[çc][õo]es:\s*[\d |]+$/, "").trim(); buf = [];
      if (!r || !cat || r.length < 15) return;
      const c = cat === "dem*" ? catDemais(r) : cat;
      itens.push({ cat: c, ano: anoDe(r), ref: r });
    };
    for (let i = i0 + 1; i < L.length; i++) {
      const l = L[i].trim();
      if (FIM_PROD.test(l)) break;
      if (!l) { fecha(); continue; }
      const h = CAT_TIT.find(([re]) => re.test(l) && (l === l.toUpperCase() || /^Patentes?$/.test(l)));
      if (h) { fecha(); cat = h[1]; continue; }
      if (IGNORA.test(l) || /^Patente:/.test(l) || /^https?:\/\//.test(l) || /^\d+\t/.test(l)) { fecha(); continue; }
      if (l === l.toUpperCase() && /[A-Z]{4}/.test(semAc(l)) && l.length < 90 && !/[.;]/.test(l)) { fecha(); console.warn("  título de seção não previsto:", l, "(" + nome + ")"); cat = null; continue; }
      buf.push(l);
    }
    fecha();
  }
  // projetos
  const proj = [];
  const p0 = L.indexOf("Projetos");
  if (p0 >= 0) {
    let tipo = "", cur = null;
    const FIM_PJ = /^(Áreas de atuação|Idiomas|Prêmios e títulos|Produções|Membro de comitê.*|Inovação|Eventos)$/;
    for (let i = p0 + 1; i < L.length; i++) {
      const l = L[i].trim();
      if (FIM_PJ.test(l)) break;
      const mt = l.match(/^Projetos? de (Pesquisa|Extensão|Ensino|Desenvolvimento.*)$|^(Outros [Pp]rojetos|Outro tipo de projeto)$/);
      if (mt) { tipo = mt[1] || "Outro"; continue; }
      const ma = l.match(/^((?:19|20)\d\d)\s*-\s*((?:19|20)\d\d|em andamento|Atual)$/i);
      if (ma) { cur = { nat: tipo, ini: +ma[1], fim: /\d/.test(ma[2]) ? +ma[2] : "Atual", tit: "", desc: [], sit: "", eq: "", fin: [], al: "" }; proj.push(cur); continue; }
      if (!cur || !l) continue;
      if (!cur.tit) { cur.tit = l; continue; }
      let m;
      if ((m = l.match(/^Situação:\s*([^,]+?)\s*(?:,\s*envolvendo (.*))?$/))) { cur.sit = m[1]; cur.al = m[2] || ""; continue; }
      if ((m = l.match(/^Equipe do projeto composta por (.*)\.$/))) { cur.eq = m[1]; continue; }
      if ((m = l.match(/^Projeto financiado pelo\(a\) (.*)\.$/))) { cur.fin.push(...m[1].split(/;\s*/)); continue; }
      if (/^(Integrantes|Alunos envolvidos|Número de|Membro:|Financiador)/.test(l)) continue;
      if (!cur.sit && !cur.eq) cur.desc.push(l);
    }
  }
  return { id, nome, cit, itens, proj };
}

// ---------- quem é quem ----------
const corpo = BASE.corpo.map(c => ({ n: c[0], id: idDe(c[2]) }));
const pos = PESSOAS.filter(p => p.c === "pos-doc" && idDe(p.la)).map(p => ({ n: p.n, id: idDe(p.la), p }));
const cvs = new Map();
for (const f of fs.readdirSync(DIR).filter(f => /^\d{16}\.txt$/.test(f))) { const cv = lerCV(fs.readFileSync(path.join(DIR, f), "utf8")); cvs.set(cv.id || f.slice(0, 16), cv); }
const faltam = [...corpo, ...pos].filter(x => !cvs.has(x.id));
if (faltam.length) console.warn("Sem currículo salvo:", faltam.map(x => x.n).join(", "));

// Nomes em citações: normalizados para busca dentro das referências.
const nc = s => " " + semAc(s).toUpperCase().replace(/[^A-Z]+/g, " ").trim() + " ";
const citDoc = corpo.map(d => { const cv = cvs.get(d.id); return [d.n, [...new Set((cv ? cv.cit : []).map(nc).filter(s => s.trim().length > 4 && s.includes(" ")))]]; });
// Mesma regra do mapa: grafias abreviadas dos docentes que aparecem nos currículos de outros.
const ALIAS = { "Jeane Aparecida Rombi de Godoy": [" ROSIN J A R G ", " ROSIM J A R G ", " GODOY J A R ", " GODOY JEANE APARECIDA ROMBI DE "], "Rosana Lia Ravache": [" RAVACHE R L ", " RAVACHE ROSANA LIA ", " RAVACHE LIA ROSANA "], "Sandra Medina Benini": [" BENINI S M ", " MEDINA BENINI SANDRA ", " BENINI SANDRA MEDINA "] };
citDoc.forEach(([n, l]) => (ALIAS[n] || []).forEach(a => { if (!l.includes(a)) l.push(a); }));
const autores = r => { const m = r.match(/^(.*?)(?:\s\.\s|\.\.\s|\. (?=[A-ZÀ-Ú0-9"'“?¿¡(]))/); return m ? m[1] : r.slice(0, 200); };
const docsNaRef = r => { const a = nc(autores(r)); return citDoc.filter(([, l]) => l.some(k => a.includes(k))).map(([n]) => n); };

// Título: o primeiro trecho, depois da lista de autores, com 3 palavras ou mais.
function tituloDe(r) {
  const a = autores(r);
  let s = r.slice(a.length).replace(/^\s*\.+\s*/, "");
  const seg = s.split(/\.\s+(?=[A-ZÀ-Ú0-9'"“(]|In:)/);
  return (seg.find(x => x.split(/\s+/).filter(w => /[a-zà-ú]{3}/i.test(w)).length >= 3) || seg[0] || "").replace(/\s*https?:\/\/\S+.*$/, "").trim();
}
const veiculoDe = r => { const org = r.match(/\(Orgs?\.\)\.\s*(.*?)\.\s*(?:\d+\s*ed|\d+ª)/i); if (org) return org[1].trim(); const t = tituloDe(r); const s = r.slice(r.indexOf(t) + t.length).replace(/^\s*\.+\s*/, ""); return (s.split(/\s*,\s*v\.|\s*,\s*(?:19|20)\d\d|\s*,\s*p\./)[0] || "").replace(/^In:\s*/, "").trim(); };

// ---------- PLAT: produção 2021–2026 dos docentes ----------
// Mesma obra em dois currículos: artigos (publicados ou aceitos) e trabalhos em anais se juntam entre si; as demais categorias, cada uma consigo.
const GRUPO = { art: "per", acei: "per", tc: "ev", rex: "ev", res: "ev" };
const nomes = PLAT0.nomes.slice();
corpo.forEach(d => { if (!nomes.includes(d.n)) nomes.push(d.n); });
const qualisTit = new Map(), qualisVei = new Map();
PLAT0.itens.filter(i => i[0] === "art" && i[4]).forEach(i => { qualisTit.set(nT(tituloDe(i[2])).slice(0, 60), i[4]); const v = nT(veiculoDe(i[2])); if (v.length > 5) qualisVei.set(v, i[4]); });
const uni = new Map(); let lidos = 0;
for (const d of corpo) {
  const cv = cvs.get(d.id); if (!cv) continue;
  for (const it of cv.itens.filter(x => x.ano >= 2021 && x.ano <= 2026)) {
    lidos++;
    const t = nT(tituloDe(it.ref)), k = (GRUPO[it.cat] || "t") + ":" + (t.length >= 20 ? t.slice(0, 60) : t + it.ano);
    const ds = new Set([d.n, ...docsNaRef(it.ref)]);
    if (uni.has(k)) { const u = uni.get(k); ds.forEach(n => u.ds.add(n)); if (u.cat === "acei" && it.cat === "art") Object.assign(u, { cat: "art", ano: it.ano, ref: it.ref }); continue; }
    let q = "";
    if (it.cat === "art") q = qualisTit.get(t.slice(0, 60)) || qualisVei.get(nT(veiculoDe(it.ref))) || "";
    uni.set(k, { ...it, ds, q });
  }
}
const ORDEM = ["acei", "art", "liv", "cap", "tc", "rex", "res", "apr", "jor", "out", "ass", "tt", "cur", "did", "edi", "rel", "mid", "web", "pat", "sw", "prj", "dem"];
const itens = [...uni.values()].sort((a, b) => b.ano - a.ano || ORDEM.indexOf(a.cat) - ORDEM.indexOf(b.cat) || a.ref.localeCompare(b.ref))
  .map(x => [x.cat, x.ano, x.ref, [...x.ds].map(n => nomes.indexOf(n)).filter(i => i >= 0).sort((a, b) => a - b), x.q]);
const PLAT = { fonte: `Currículos Lattes dos ${corpo.length} docentes, versão de ${DATA}`, nomes, itens };

// ---------- PROJ: projetos ativos de 2021 em diante ----------
const corpoN = new Map(corpo.map(d => [nT(d.n), d.n]));
const docDoNome = n => { const k = nT(n); if (corpoN.has(k)) return corpoN.get(k); const w = semAc(n).toLowerCase().split(/\s+/).filter(x => !LIG.has(x));
  const c = corpo.find(d => { const v = semAc(d.n).toLowerCase().split(/\s+/).filter(x => !LIG.has(x)); return v[0] === w[0] && v[v.length - 1] === w[w.length - 1]; }); return c ? c.n : ""; };
const T_PJ = { "Pesquisa": "pesquisa", "Extensão": "extensão", "Ensino": "ensino" };
const alunos = s => { if (!s) return ""; const o = []; for (const m of s.matchAll(/(\d+) alunos? (?:de |em )?(graduação|mestrado acadêmico|mestrado profissional|doutorado|especialização|curso técnico\/profissionalizante)/gi)) o.push(`${m[2][0].toUpperCase() + m[2].slice(1)}: (${m[1]})`); return o.join(" / "); };
const proj0 = new Map(PROJ0.map(p => [nT(p.tit).slice(0, 60), p]));
const pj = new Map();
for (const d of corpo) {
  const cv = cvs.get(d.id); if (!cv) continue;
  for (const p of cv.proj.filter(p => p.fim === "Atual" || p.fim >= 2021)) {
    const k = nT(p.tit).slice(0, 60); if (!k) continue;
    const eq = p.eq.split(/\),\s*|\)\s+e\s+/).map(s => s.replace(/\)?\.?$/, "")).map(s => { const m = s.match(/^(.*?)\s*\((Coordenador|Integrante|Responsável)[^)]*$/i) || s.match(/^(.*?)\s*\((.*)$/); return m ? [m[1].trim(), m[2]] : [s.trim(), ""]; }).filter(x => x[0]);
    const coordRaw = (eq.find(x => /Coordenador|Responsável/i.test(x[1])) || eq[0] || [d.n])[0];
    const coord = docDoNome(coordRaw) || coordRaw;
    const membros = eq.map(x => docDoNome(x[0]) || x[0]).filter(n => n !== coord);
    const docs = [...new Set([coord, ...membros, d.n].filter(n => corpo.some(c => c.n === n)))].sort((a, b) => a.localeCompare(b));
    if (pj.has(k)) { const u = pj.get(k); docs.forEach(n => { if (!u.docs.includes(n)) u.docs.push(n); }); u.docs.sort((a, b) => a.localeCompare(b)); continue; }
    const v = proj0.get(k) || {};
    const desc = p.desc.join(" ").trim();
    const fin = p.fin.map(f => f.replace(/ por meio de /, " - ")).join("; ");
    pj.set(k, { t: T_PJ[p.nat] || "outro", ini: p.ini, fim: p.fim, tit: p.tit, desc: desc || v.desc || "", sit: p.sit ? p.sit[0].toUpperCase() + p.sit.slice(1) : (v.sit || ""),
      coord, eq: membros, docs, al: alunos(p.al) || v.al || "", fin: (v.fin && v.fin.length > fin.length ? v.fin : fin), nat: p.nat || v.nat || "Outra" });
  }
}
const PROJ = [...pj.values()].sort((a, b) => (b.fim === "Atual") - (a.fim === "Atual") || b.ini - a.ini || a.tit.localeCompare(b.tit));

// ---------- FICHA_2025: produção 2025–2026 por docente (OpenAlex + Lattes) ----------
const C25 = { art: "per", tc: "ev", rex: "ev", res: "ev", liv: "liv", cap: "cap" };
const F25 = {}; let novos25 = 0;
for (const d of corpo) {
  const ant = (FICHA_2025[d.n] || []).slice(), visto = new Set(ant.map(x => nT(x.titulo).slice(0, 50)));
  for (const [, ano, ref, ds] of itens) {
    const cat = C25[itens.find(i => i[2] === ref)[0]];
    if (!cat || ano < 2025 || !ds.includes(nomes.indexOf(d.n))) continue;
    const t = tituloDe(ref), k = nT(t).slice(0, 50);
    const igual = x => { const v = nT(x.titulo).slice(0, 50); return v && (v.startsWith(k.slice(0, 30)) || k.startsWith(v.slice(0, 30))); };
    const ja = ant.find(igual);
    // O Lattes diz que é artigo em periódico: corrige a classificação vinda do OpenAlex.
    if (ja) { if (cat === "per" && ja.cat !== "per") Object.assign(ja, { cat: "per", periodico: veiculoDe(ref) || ja.periodico }); continue; }
    if (!k) continue;
    visto.add(k); novos25++;
    const doi = (ref.match(/\b(10\.\d{4,9}\/[^\s,;]+[^\s,;.])/) || [])[1] || "";
    ant.push({ ano: String(ano), titulo: t, periodico: veiculoDe(ref), doi: doi ? "https://doi.org/" + doi : "", disc: 0, ev: 0, cat, tipo_oa: "lattes" });
  }
  F25[d.n] = ant.sort((a, b) => b.ano.localeCompare(a.ano) || a.titulo.localeCompare(b.titulo));
}

// ---------- PESSOAS.ob: trabalhos de pós-docs, discentes e egressos ----------
// Pós-doutorandos: do próprio Lattes, desde o ano de ingresso. Discentes e egressos: das referências dos docentes,
// só quando o sobrenome e TODAS as iniciais conferem com o nome completo (regra da auditoria de 21/10/2026).
const iniN = n => semAc(n).toUpperCase().split(/\s+/).filter(w => !LIG.has(w.toLowerCase()));
const chavesPessoa = n => { const w = iniN(n); if (w.length < 2) return []; const sob = w[w.length - 1], ini = w.slice(0, -1).map(x => x[0]).join(" ");
  return [` ${sob} ${ini} `, ` ${w.join(" ")} `.replace(/ /g, " "), ` ${sob} ${w.slice(0, -1).join(" ")} `]; };
const obNovas = new Map(); let obAdd = 0;
const addOb = (p, ano, ref, cat) => {
  const t = tituloDe(ref), k = nT(t).slice(0, 40); if (k.length < 12) return;
  if (p.ob.some(o => { const v = nT(o[1]).slice(0, 40); return v && (v.startsWith(k.slice(0, 25)) || k.startsWith(v.slice(0, 25))); })) return;
  const doi = (ref.match(/\b(10\.\d{4,9}\/[^\s,;]+[^\s,;.])/) || [])[1] || "";
  p.ob.push([ano, t, veiculoDe(ref), doi ? "https://doi.org/" + doi : "", docsNaRef(ref)]); obAdd++;
  if (!obNovas.has(p.n)) obNovas.set(p.n, []); obNovas.get(p.n).push([ano, t, veiculoDe(ref), doi ? "https://doi.org/" + doi : "", docsNaRef(ref)]);
};
const OB_CAT = new Set(["art", "cap", "tc", "rex"]);
// Pós-doutorandos: por pedido da coordenação (03/12/2026), o site usa só o Lattes dos professores.
// Para voltar a ler o Lattes dos pós-docs, rode com POSDOC_LATTES=1.
for (const x of process.env.POSDOC_LATTES === "1" ? pos : []) {
  const cv = cvs.get(x.id); if (!cv) continue;
  const desde = +String(x.p.in).slice(0, 4) || 2021;
  cv.itens.filter(i => i.cat === "art" && i.ano >= desde && i.ano <= 2026).forEach(i => addOb(x.p, i.ano, i.ref, i.cat));
}
for (const p of PESSOAS.filter(p => p.c !== "pos-doc")) {
  const ks = chavesPessoa(p.n); if (!ks.length) continue;
  const desde = (+String(p.in).slice(0, 4) || 2019) - 1;
  for (const [cat, ano, ref] of itens) {
    if (!OB_CAT.has(cat) || cat === "acei" || ano < desde) continue;
    const a = nc(autores(ref));
    if (ks.some(k => a.includes(k))) addOb(p, ano, ref, cat);
  }
}

// ---------- totais ----------
const per25 = new Map(); Object.values(F25).flat().filter(x => x.cat === "per" && +x.ano >= 2025).forEach(x => per25.set(x.doi || nT(x.titulo).slice(0, 50), x));
const a25 = [...per25.values()].filter(x => x.ano === "2025").length, a26 = [...per25.values()].filter(x => x.ano === "2026").length;
const resumo = { data: DATA, docentes: corpo.filter(d => cvs.has(d.id)).length, posdocs: pos.filter(x => cvs.has(x.id)).length, itensLidos: lidos, PLAT: itens.length, PLAT_antes: PLAT0.itens.length,
  PROJ: PROJ.length, PROJ_antes: PROJ0.length, ficha25_novos: novos25, artigos2025: a25, artigos2026: a26, ob_novas: obAdd,
  porCat: Object.fromEntries(ORDEM.map(c => [c, itens.filter(i => i[0] === c).length])) };
console.log(JSON.stringify(resumo, null, 1));

// ---------- saída ----------
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "prodlattes.js"), `// Produção 2021–2026 lida dos currículos Lattes dos docentes (${DATA}): [categoria, ano, referência, índices em PLAT.nomes, Qualis].
// Gerado por gerador/lattes/ler-lattes.js a partir das páginas públicas do Lattes; obras em coautoria entre docentes aparecem uma vez.
const PLAT = ${JSON.stringify(PLAT)};
` + fs.readFileSync(path.join(SRC, "prodlattes.js"), "utf8").split("\n").slice(3).join("\n"));
fs.writeFileSync(path.join(OUT, "projlattes.js"), `// Projetos de pesquisa, extensão, ensino e outros dos docentes, ativos de 2021 em diante, lidos nos currículos Lattes (${DATA}).
// Gerado por gerador/lattes/ler-lattes.js; projetos com vários docentes aparecem uma vez.
const PROJ = ${JSON.stringify(PROJ)};
` + fs.readFileSync(path.join(SRC, "projlattes.js"), "utf8").split("\n").slice(3).join("\n"));
const [dd, mm, aa] = DATA.split("/");
fs.writeFileSync(path.join(OUT, "lattes-ajustes.js"), `// Atualização pelos currículos Lattes de ${DATA} (docentes e pós-doutorandos). Carregado depois dos arquivos do portal.
// Gerado por gerador/lattes/ler-lattes.js. Completa FICHA_2025 (OpenAlex) com a produção 2025–2026 declarada no Lattes,
// acrescenta trabalhos de pós-doutorandos, discentes e egressos encontrados nos currículos e refaz os totais que dependem disso.
(function () {
  const F = ${JSON.stringify(F25)};
  for (const k of Object.keys(FICHA_2025)) delete FICHA_2025[k];
  Object.assign(FICHA_2025, F);
  BASE.ar2025 = Object.fromEntries(BASE.corpo.map(c => [c[0], (FICHA_2025[c[0]] || []).filter(x => x.cat === "per").length]));
  const OB = ${JSON.stringify(Object.fromEntries(obNovas))};
  PESSOAS.forEach(p => (OB[p.n] || []).forEach(o => { const k = String(o[1]).toLowerCase().slice(0, 40); if (!p.ob.some(x => String(x[1]).toLowerCase().slice(0, 40) === k)) p.ob.push(o); }));
  const kp = BASE.kpis.find(k => k[0] === "Artigos em periódicos"); if (kp) kp[1] = String(117 + ${a25} + ${a26});
  ATUALIZ.secoes.docentes = ATUALIZ.secoes.producao = ATUALIZ.secoes.pessoas = "${DATA}";
  if (ATUALIZ.geral.split("/").reverse().join("") < "${aa}${mm}${dd}") ATUALIZ.geral = "${DATA}";
})();
`);
fs.writeFileSync(path.join(OUT, "resumo.json"), JSON.stringify(resumo, null, 1));
