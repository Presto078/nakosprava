import { useState, useRef } from "react";

// ─── DESIGN ──────────────────────────────────────────────────────────────────
const C = {
  bg:"#07090f", surface:"#0e1118", card:"#141720", cardHov:"#191d2a",
  border:"#1e2235", borderL:"#272d42",
  accent:"#4f7ef0", accentS:"#0f1a38", accentD:"#2a4baa",
  green:"#2ecc8a",  greenS:"#061710",
  red:"#e05555",    redS:"#1f0a0a",
  orange:"#e8a030", orangeS:"#1f1404",
  purple:"#9b7ef5", purpleS:"#110d22",
  blue:"#38b2e8",   blueS:"#061520",
  teal:"#2ed8c8",   tealS:"#061a18",
  text:"#dde1ee",   muted:"#5a6380",  dim:"#2e3450",
};

const fmt  = n => new Intl.NumberFormat("cs-CZ",{style:"currency",currency:"CZK",maximumFractionDigits:0}).format(n);
const fmtK = n => { if(Math.abs(n)>=1000000) return (n/1000000).toFixed(1)+"M"; if(Math.abs(n)>=1000) return Math.round(n/1000)+"k"; return String(n); };
const mesicFull = m => { const [y,mo]=m.split("-"); return ["","Leden","Únor","Březen","Duben","Květen","Červen","Červenec","Srpen","Září","Říjen","Listopad","Prosinec"][+mo]+" "+y; };

// ─── TYP INFO ─────────────────────────────────────────────────────────────────
const TYP = {
  najem:    { label:"Nájem",     color:C.green,  icon:"🏠" },
  energie:  { label:"Energie",   color:C.orange, icon:"⚡" },
  plyn:     { label:"Plyn",      color:C.blue,   icon:"🔥" },
  voda:     { label:"Voda",      color:C.teal,   icon:"💧" },
  udrzba:   { label:"Údržba",    color:C.purple, icon:"🔧" },
  poplatek: { label:"Poplatky",  color:C.muted,  icon:"📋" },
  dan:      { label:"Daně",      color:C.red,    icon:"🏛" },
  odpad:    { label:"Odpad",     color:"#6aa34a",icon:"🗑"  },
  kauce:    { label:"Kauce",     color:C.purple, icon:"🔒" },
  ostatni:  { label:"Ostatní",   color:C.muted,  icon:"📌" },
};

// ═══════════════════════════════════════════════════════════════════════════════
// DATA
// ═══════════════════════════════════════════════════════════════════════════════
const INIT_DOMY = [
  {
    id:"hm",
    nazev:"Heleny Malířové 12",
    adresa:"Heleny Malířové 401/12, Praha 6",
    emoji:"🏢", color:C.accent,
    bytu:15, aktivnichNajemniku:9,
    mesicniPrijem:222300,
    najemnici:[
      {id:1,  byt:"Byt 1",  jmeno:"Merlo William Freder",  najem:21000,zaloha:0,ucet:"4202052093/0800",  aktivni:true, od:"2025-01",pozn:""},
      {id:2,  byt:"Byt 3",  jmeno:"Novak Andrea",           najem:19000,zaloha:0,ucet:"351659827/0300",   aktivni:false,od:"2025-01",do:"2025-05",pozn:"Zpočátku 18 000"},
      {id:3,  byt:"Byt 5",  jmeno:"Kolesnyk Larysa",        najem:22000,zaloha:0,ucet:"305098598/0300",   aktivni:true, od:"2025-01",pozn:"9/2025 jen 19 000"},
      {id:4,  byt:"Byt 10", jmeno:"Brostova Martina",       najem:28000,zaloha:0,ucet:"329895217/0300",   aktivni:true, od:"2025-11",pozn:""},
      {id:5,  byt:"Byt 11", jmeno:"Georgia Antonaropoulou", najem:20800,zaloha:0,ucet:"794258002/5500",   aktivni:true, od:"2025-01",pozn:"Občas doplatky"},
      {id:6,  byt:"Byt 12", jmeno:"Pléhová Denisa",         najem:23000,zaloha:0,ucet:"2701491964/2010",  aktivni:true, od:"2025-01",pozn:""},
      {id:7,  byt:"Byt 13", jmeno:"Jana Tocauerová",        najem:18000,zaloha:0,ucet:"5460986002/5500",  aktivni:false,od:"2025-01",do:"2025-12",pozn:"Velká část plateb chybí"},
      {id:8,  byt:"Byt 14", jmeno:"Mgr. Ježková / Wagner",  najem:28650,zaloha:0,ucet:"988985013/0800",   aktivni:true, od:"2025-01",pozn:""},
      {id:9,  byt:"Byt 15", jmeno:"Mgr. Ladislav Tabák",    najem:36200,zaloha:0,ucet:"234840002/5500",   aktivni:true, od:"2025-02",pozn:"Kauce 50 000"},
      {id:10, byt:"Byt ?",  jmeno:"Monika Urbanová",        najem:19500,zaloha:0,ucet:"123-3342080227/0100",aktivni:true,od:"2025-01",pozn:""},
      {id:11, byt:"Byt ?",  jmeno:"Kakaletris Dimitrios",   najem:20800,zaloha:0,ucet:"5513144053/0800",  aktivni:false,od:"2025-04",do:"2025-11",pozn:""},
      {id:12, byt:"Byt ?",  jmeno:"Jan Štefl",              najem:19000,zaloha:0,ucet:"2046977027/3030",  aktivni:false,od:"2025-09",do:"2025-12",pozn:""},
    ],
    // Výpis bank. transakcí — příchozí i odchozí
    vypis:[
      // Příchozí — nájmy (mesicNajmu = měsíc na který se platba vztahuje)
      {id:1,  datum:"2024-12-30",castka:21000, smer:"in", popis:"Merlo William — 01/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-01", typ:"najem"},
      {id:2,  datum:"2025-01-27",castka:21000, smer:"in", popis:"Merlo William — 02/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-02", typ:"najem"},
      {id:3,  datum:"2025-02-25",castka:21000, smer:"in", popis:"Merlo William — 03/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-03", typ:"najem"},
      {id:4,  datum:"2025-03-26",castka:21000, smer:"in", popis:"Merlo William — 04/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-04", typ:"najem"},
      {id:5,  datum:"2025-04-28",castka:21000, smer:"in", popis:"Merlo William — 05/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-05", typ:"najem"},
      {id:6,  datum:"2025-05-28",castka:21000, smer:"in", popis:"Merlo William — 06/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-06", typ:"najem"},
      {id:7,  datum:"2025-06-27",castka:21000, smer:"in", popis:"Merlo William — 07/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-07", typ:"najem"},
      {id:8,  datum:"2025-07-30",castka:21000, smer:"in", popis:"Merlo William — 08/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-08", typ:"najem"},
      {id:9,  datum:"2025-08-29",castka:21000, smer:"in", popis:"Merlo William — 09/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-09", typ:"najem"},
      {id:10, datum:"2025-09-26",castka:21000, smer:"in", popis:"Merlo William — 10/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-10", typ:"najem"},
      {id:11, datum:"2025-10-27",castka:21000, smer:"in", popis:"Merlo William — 11/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-11", typ:"najem"},
      {id:12, datum:"2025-11-26",castka:21000, smer:"in", popis:"Merlo William — 12/25 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2025-12", typ:"najem"},
      {id:13, datum:"2024-12-31",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-01", typ:"najem"},
      {id:14, datum:"2025-02-12",castka:2000,  smer:"in", popis:"Kolesnyk Larysa — Byt 5 (doplatek)",    ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-02", typ:"najem"},
      {id:15, datum:"2025-03-06",castka:21000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-03", typ:"najem"},
      {id:16, datum:"2025-04-01",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-04", typ:"najem"},
      {id:17, datum:"2025-05-09",castka:21000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-05", typ:"najem"},
      {id:18, datum:"2025-06-02",castka:19000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-06", typ:"najem"},
      {id:19, datum:"2025-07-02",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-07", typ:"najem"},
      {id:20, datum:"2025-08-04",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-08", typ:"najem"},
      {id:21, datum:"2025-09-05",castka:19000, smer:"in", popis:"Kolesnyk Larysa — Byt 5 (–3 000)",      ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-09", typ:"najem"},
      {id:22, datum:"2025-10-06",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-10", typ:"najem"},
      {id:23, datum:"2025-11-04",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-11", typ:"najem"},
      {id:24, datum:"2025-12-08",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2025-12", typ:"najem"},
      {id:25, datum:"2025-12-15",castka:28000, smer:"in", popis:"Brostova Martina — byt 10 (11/2025)",   ucet:"329895217/0300",  najemnikId:4, mesicNajmu:"2025-11", typ:"najem"},
      {id:26, datum:"2025-12-25",castka:28000, smer:"in", popis:"Brostova Martina — byt 10 (12/2025)",   ucet:"329895217/0300",  najemnikId:4, mesicNajmu:"2025-12", typ:"najem"},
      {id:27, datum:"2024-12-13",castka:20800, smer:"in", popis:"Georgia Antonaropoulou — Flat 11 Jan",   ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-01", typ:"najem"},
      {id:28, datum:"2025-01-15",castka:22100, smer:"in", popis:"Georgia — Flat 11 Feb +dopl.1300",       ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-02", typ:"najem"},
      {id:29, datum:"2025-02-13",castka:20800, smer:"in", popis:"Georgia — Flat 11 March",                ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-03", typ:"najem"},
      {id:30, datum:"2025-03-13",castka:20800, smer:"in", popis:"Georgia — Flat 11 April",                ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-04", typ:"najem"},
      {id:31, datum:"2025-04-14",castka:20800, smer:"in", popis:"Georgia — Flat 11 May",                  ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-05", typ:"najem"},
      {id:32, datum:"2025-05-14",castka:20800, smer:"in", popis:"Georgia — Flat 11 June",                 ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-06", typ:"najem"},
      {id:33, datum:"2025-06-12",castka:20800, smer:"in", popis:"Georgia — Flat 11 July",                 ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-07", typ:"najem"},
      {id:34, datum:"2025-07-14",castka:20800, smer:"in", popis:"Georgia — Flat 11 August",               ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-08", typ:"najem"},
      {id:35, datum:"2025-08-13",castka:20800, smer:"in", popis:"Georgia — Flat 11 September",            ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-09", typ:"najem"},
      {id:36, datum:"2025-09-12",castka:20800, smer:"in", popis:"Georgia — Flat 11 October",              ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-10", typ:"najem"},
      {id:37, datum:"2025-10-15",castka:20800, smer:"in", popis:"Georgia — Flat 11 November",             ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-11", typ:"najem"},
      {id:38, datum:"2025-11-13",castka:20800, smer:"in", popis:"Georgia — Flat 11 December",             ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2025-12", typ:"najem"},
      {id:39, datum:"2024-12-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-01", typ:"najem"},
      {id:40, datum:"2025-01-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-02", typ:"najem"},
      {id:41, datum:"2025-02-24",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-03", typ:"najem"},
      {id:42, datum:"2025-03-24",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-04", typ:"najem"},
      {id:43, datum:"2025-04-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-05", typ:"najem"},
      {id:44, datum:"2025-05-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-06", typ:"najem"},
      {id:45, datum:"2025-06-23",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-07", typ:"najem"},
      {id:46, datum:"2025-07-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-08", typ:"najem"},
      {id:47, datum:"2025-08-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-09", typ:"najem"},
      {id:48, datum:"2025-09-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-10", typ:"najem"},
      {id:49, datum:"2025-10-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-11", typ:"najem"},
      {id:50, datum:"2025-11-24",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2025-12", typ:"najem"},
      {id:51, datum:"2025-01-19",castka:18000, smer:"in", popis:"Jana Tocauerová — Byt 13",               ucet:"5460986002/5500", najemnikId:7, mesicNajmu:"2025-01", typ:"najem"},
      {id:52, datum:"2025-12-30",castka:22000, smer:"in", popis:"Jana Tocauerová — dluh",                 ucet:"5460986002/5500", najemnikId:7, mesicNajmu:"2025-11", typ:"najem"},
      {id:53, datum:"2025-12-31",castka:18000, smer:"in", popis:"Jana Tocauerová — 12/2025",              ucet:"5460986002/5500", najemnikId:7, mesicNajmu:"2025-12", typ:"najem"},
      {id:54, datum:"2024-12-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-01", typ:"najem"},
      {id:55, datum:"2025-01-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-02", typ:"najem"},
      {id:56, datum:"2025-02-24",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-03", typ:"najem"},
      {id:57, datum:"2025-03-24",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-04", typ:"najem"},
      {id:58, datum:"2025-04-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-05", typ:"najem"},
      {id:59, datum:"2025-05-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-06", typ:"najem"},
      {id:60, datum:"2025-06-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-07", typ:"najem"},
      {id:61, datum:"2025-07-23",castka:28650, smer:"in", popis:"Wagner Alena — Byt 14",                  ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-08", typ:"najem"},
      {id:62, datum:"2025-08-25",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-09", typ:"najem"},
      {id:63, datum:"2025-09-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-10", typ:"najem"},
      {id:64, datum:"2025-10-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-11", typ:"najem"},
      {id:65, datum:"2025-11-24",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2025-12", typ:"najem"},
      {id:66, datum:"2025-02-07",castka:28443, smer:"in", popis:"Mgr. Tabák Ladislav — 1. nájem byt 15", ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-02", typ:"najem"},
      {id:67, datum:"2025-02-07",castka:50000, smer:"in", popis:"Mgr. Tabák Ladislav — kauce byt 15",    ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-02", typ:"kauce"},
      {id:68, datum:"2025-02-24",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 03/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-03", typ:"najem"},
      {id:69, datum:"2025-04-10",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 04/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-04", typ:"najem"},
      {id:70, datum:"2025-05-20",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 05/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-05", typ:"najem"},
      {id:71, datum:"2025-06-10",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 06/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-06", typ:"najem"},
      {id:72, datum:"2025-07-08",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 07/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-07", typ:"najem"},
      {id:73, datum:"2025-08-11",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 08/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-08", typ:"najem"},
      {id:74, datum:"2025-09-08",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 09/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-09", typ:"najem"},
      {id:75, datum:"2025-10-16",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 10/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-10", typ:"najem"},
      {id:76, datum:"2025-11-20",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 11/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-11", typ:"najem"},
      {id:77, datum:"2025-12-12",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 12/2025",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2025-12", typ:"najem"},
      {id:78, datum:"2024-12-27",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-01",typ:"najem"},
      {id:79, datum:"2025-01-21",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-02",typ:"najem"},
      {id:80, datum:"2025-02-19",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-03",typ:"najem"},
      {id:81, datum:"2025-03-18",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-04",typ:"najem"},
      {id:82, datum:"2025-04-16",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-05",typ:"najem"},
      {id:83, datum:"2025-05-20",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-06",typ:"najem"},
      {id:84, datum:"2025-06-19",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-07",typ:"najem"},
      {id:85, datum:"2025-07-21",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-08",typ:"najem"},
      {id:86, datum:"2025-08-18",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-09",typ:"najem"},
      {id:87, datum:"2025-09-25",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-10",typ:"najem"},
      {id:88, datum:"2025-10-22",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-11",typ:"najem"},
      {id:89, datum:"2025-11-18",castka:19500, smer:"in", popis:"Monika Urbanová — nájem",               ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2025-12",typ:"najem"},
      {id:90, datum:"2025-04-24",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — rent",           ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-04",typ:"najem"},
      {id:91, datum:"2025-05-25",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — rent",           ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-05",typ:"najem"},
      {id:92, datum:"2025-06-24",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — rent",           ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-06",typ:"najem"},
      {id:93, datum:"2025-07-23",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — rent",           ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-07",typ:"najem"},
      {id:94, datum:"2025-08-25",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — rent",           ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-08",typ:"najem"},
      {id:95, datum:"2025-09-23",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — September",      ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-09",typ:"najem"},
      {id:96, datum:"2025-10-22",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — October",        ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-10",typ:"najem"},
      {id:97, datum:"2025-11-19",castka:20800, smer:"in", popis:"Kakaletris Dimitrios — Dec rent",       ucet:"5513144053/0800",  najemnikId:11,mesicNajmu:"2025-11",typ:"najem"},
      {id:98, datum:"2025-08-25",castka:19000, smer:"in", popis:"Jan Štefl — nájemné září 2025",         ucet:"2046977027/3030",  najemnikId:12,mesicNajmu:"2025-09",typ:"najem"},
      {id:99, datum:"2025-09-25",castka:19000, smer:"in", popis:"Jan Štefl — nájemné říjen 2025",        ucet:"2046977027/3030",  najemnikId:12,mesicNajmu:"2025-10",typ:"najem"},
      {id:100,datum:"2025-10-29",castka:19000, smer:"in", popis:"Jan Štefl — nájemné listopad 2025",     ucet:"2046977027/3030",  najemnikId:12,mesicNajmu:"2025-11",typ:"najem"},
      {id:101,datum:"2025-12-30",castka:18000, smer:"in", popis:"Jan Štefl — nájemné prosinec 2025",     ucet:"2046977027/3030",  najemnikId:12,mesicNajmu:"2025-12",typ:"najem"},
      // Odchozí — náklady
      {id:200,datum:"2025-01-08", castka:10900,smer:"out",popis:"PRE – Pražská energetika",              ucet:"19-2784000277/0100",typ:"energie",  faktura:null},
      {id:201,datum:"2025-01-09", castka:5600, smer:"out",popis:"Plyn HM – trvalý příkaz",               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:202,datum:"2025-01-27", castka:10900,smer:"out",popis:"PRE – Pražská energetika",              ucet:"19-2784000277/0100",typ:"energie",  faktura:null},
      {id:203,datum:"2025-02-05", castka:10900,smer:"out",popis:"PRE – trvalý příkaz",                   ucet:"19-2784000277/0100",typ:"energie",  faktura:null},
      {id:204,datum:"2025-02-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:205,datum:"2025-02-12", castka:7320, smer:"out",popis:"Pražské vodovody – vyúčtování",         ucet:"182-4000505031/0100",typ:"voda",    faktura:null},
      {id:206,datum:"2025-02-28", castka:10889,smer:"out",popis:"Oprava kotle",                          ucet:"1790166017/3030",   typ:"udrzba",   faktura:null},
      {id:207,datum:"2025-03-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:208,datum:"2025-03-13", castka:2726, smer:"out",popis:"Pražské služby – komunální odpad",      ucet:"20001-7607091/0100",typ:"odpad",    faktura:null},
      {id:209,datum:"2025-03-14", castka:10560,smer:"out",popis:"Dobrá energie – trvalý příkaz",         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:210,datum:"2025-03-17", castka:3641, smer:"out",popis:"Dobrá energie – doplatek",              ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:211,datum:"2025-04-07", castka:18635,smer:"out",popis:"Dobrá energie – doplatek",              ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:212,datum:"2025-04-08", castka:10560,smer:"out",popis:"Dobrá energie – trvalý příkaz",         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:213,datum:"2025-04-09", castka:12780,smer:"out",popis:"QR místní poplatek PKO",                ucet:"90018-5157998/6000",typ:"poplatek", faktura:null},
      {id:214,datum:"2025-04-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:215,datum:"2025-05-07", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:216,datum:"2025-05-09", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:217,datum:"2025-05-20", castka:17617,smer:"out",popis:"Pražské vodovody – doplatek",           ucet:"182-4000505031/0100",typ:"voda",    faktura:null},
      {id:218,datum:"2025-06-06", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:219,datum:"2025-06-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:220,datum:"2025-06-23", castka:30074,smer:"out",popis:"Platba soud (2727/2700)",               ucet:"2727/2700",         typ:"poplatek", faktura:null},
      {id:221,datum:"2025-07-03", castka:31200,smer:"out",popis:"Daň z nemovitosti",                     ucet:"7755-77628031/0710",typ:"dan",      faktura:null},
      {id:222,datum:"2025-07-03", castka:183332,smer:"out",popis:"Finanční úřad",                        ucet:"721-77628031/0710", typ:"dan",      faktura:null},
      {id:223,datum:"2025-07-08", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:224,datum:"2025-07-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:225,datum:"2025-08-07", castka:8165, smer:"out",popis:"Oprava – výdaj",                        ucet:"1790166017/3030",   typ:"udrzba",   faktura:null},
      {id:226,datum:"2025-08-08", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:227,datum:"2025-08-08", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:228,datum:"2025-08-12", castka:5640, smer:"out",popis:"Vodovody – doplatek",                   ucet:"182-4000505031/0100",typ:"voda",    faktura:null},
      {id:229,datum:"2025-08-22", castka:11979,smer:"out",popis:"Měření hluku – Kontrahluk s.r.o.",      ucet:"43-3846890207/0100",typ:"udrzba",   faktura:null},
      {id:230,datum:"2025-09-08", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:231,datum:"2025-09-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:232,datum:"2025-09-15", castka:19676,smer:"out",popis:"Servis kotlů",                          ucet:"1790166017/3030",   typ:"udrzba",   faktura:null},
      {id:233,datum:"2025-10-08", castka:13700,smer:"out",popis:"Dobrá energie",                         ucet:"6273632/0800",      typ:"energie",  faktura:null},
      {id:234,datum:"2025-10-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:235,datum:"2025-10-15", castka:18360,smer:"out",popis:"QR místní poplatek PKO",                ucet:"90018-5157998/6000",typ:"poplatek", faktura:null},
      {id:236,datum:"2025-11-05", castka:10900,smer:"out",popis:"PRE – Pražská energetika",              ucet:"19-2784000277/0100",typ:"energie",  faktura:null},
      {id:237,datum:"2025-11-10", castka:8460, smer:"out",popis:"Pražské vodovody – vyúčtování",         ucet:"182-4000505031/0100",typ:"voda",    faktura:null},
      {id:238,datum:"2025-11-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:239,datum:"2025-12-10", castka:5600, smer:"out",popis:"Plyn HM",                               ucet:"117671123/0300",    typ:"plyn",     faktura:null},
      {id:240,datum:"2025-12-10", castka:19080,smer:"out",popis:"QR Heleny Malířové – poplatek",         ucet:"90018-5157998/6000",typ:"poplatek", faktura:null},
      {id:241,datum:"2025-12-20", castka:9524, smer:"out",popis:"Oprava kotle",                          ucet:"1790166017/3030",   typ:"udrzba",   faktura:null},
      // ── 2026 ──────────────────────────────────────────────
      {id:1150,datum:"2025-12-23",castka:21000, smer:"in", popis:"Merlo William — 01/26 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2026-01", typ:"najem"},
      {id:1151,datum:"2026-01-27",castka:21000, smer:"in", popis:"Merlo William — 02/26 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2026-02", typ:"najem"},
      {id:1152,datum:"2026-02-27",castka:21000, smer:"in", popis:"Merlo William — 03/26 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2026-03", typ:"najem"},
      {id:1153,datum:"2026-03-27",castka:21000, smer:"in", popis:"Merlo William — 04/26 HELENY MALIROVE", ucet:"4202052093/0800", najemnikId:1, mesicNajmu:"2026-04", typ:"najem"},
      {id:1160,datum:"2026-01-02",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2026-01", typ:"najem"},
      {id:1161,datum:"2026-02-01",castka:22000, smer:"in", popis:"Kolesnyk Larysa — Byt 5",               ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2026-02", typ:"najem"},
      {id:1162,datum:"2026-03-06",castka:21000, smer:"in", popis:"Kolesnyk Larysa — Byt 5 (–1 000)",      ucet:"305098598/0300",  najemnikId:3, mesicNajmu:"2026-03", typ:"najem"},
      {id:1170,datum:"2026-01-25",castka:28000, smer:"in", popis:"Brostova Martina — byt 10 (01/2026)",   ucet:"329895217/0300",  najemnikId:4, mesicNajmu:"2026-01", typ:"najem"},
      {id:1171,datum:"2026-02-24",castka:28000, smer:"in", popis:"Brostova Martina — byt 10 (02/2026)",   ucet:"329895217/0300",  najemnikId:4, mesicNajmu:"2026-02", typ:"najem"},
      {id:1172,datum:"2026-03-24",castka:28000, smer:"in", popis:"Brostova Martina — byt 10 (03/2026)",   ucet:"329895217/0300",  najemnikId:4, mesicNajmu:"2026-03", typ:"najem"},
      {id:1180,datum:"2025-12-12",castka:20800, smer:"in", popis:"Georgia — Flat 11 Jan 2026",             ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2026-01", typ:"najem"},
      {id:1181,datum:"2026-01-16",castka:24200, smer:"in", popis:"Georgia — Flat 11 Feb 26 +1700 za led",  ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2026-02", typ:"najem"},
      {id:1182,datum:"2026-02-16",castka:22500, smer:"in", popis:"Georgia — Flat 11 March 2026",           ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2026-03", typ:"najem"},
      {id:1183,datum:"2026-03-13",castka:22500, smer:"in", popis:"Georgia — Flat 11 April 2026",           ucet:"794258002/5500",  najemnikId:5, mesicNajmu:"2026-04", typ:"najem"},
      {id:1190,datum:"2025-12-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2026-01", typ:"najem"},
      {id:1191,datum:"2026-01-22",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2026-02", typ:"najem"},
      {id:1192,datum:"2026-02-23",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2026-03", typ:"najem"},
      {id:1193,datum:"2026-03-23",castka:23000, smer:"in", popis:"Pléhová Denisa — Byt 12",                ucet:"2701491964/2010", najemnikId:6, mesicNajmu:"2026-04", typ:"najem"},
      {id:1200,datum:"2025-12-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2026-01", typ:"najem"},
      {id:1201,datum:"2026-01-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2026-02", typ:"najem"},
      {id:1202,datum:"2026-02-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2026-03", typ:"najem"},
      {id:1203,datum:"2026-03-23",castka:28650, smer:"in", popis:"Mgr. Ježková Alena — Byt 14",            ucet:"988985013/0800",  najemnikId:8, mesicNajmu:"2026-04", typ:"najem"},
      {id:1210,datum:"2025-12-12",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 01/2026",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2026-01", typ:"najem"},
      {id:1211,datum:"2026-01-29",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 02/2026",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2026-02", typ:"najem"},
      {id:1212,datum:"2026-02-25",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 03/2026",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2026-03", typ:"najem"},
      {id:1213,datum:"2026-03-27",castka:36200, smer:"in", popis:"Mgr. Tabák Ladislav — 04/2026",         ucet:"234840002/5500",  najemnikId:9, mesicNajmu:"2026-04", typ:"najem"},
      {id:1220,datum:"2025-12-27",castka:19500, smer:"in", popis:"Monika Urbanová — nájem 01/2026",        ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2026-01",typ:"najem"},
      {id:1221,datum:"2026-01-21",castka:19500, smer:"in", popis:"Monika Urbanová — nájem 02/2026",        ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2026-02",typ:"najem"},
      {id:1222,datum:"2026-02-25",castka:19500, smer:"in", popis:"Monika Urbanová — nájem 03/2026",        ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2026-03",typ:"najem"},
      {id:1223,datum:"2026-03-20",castka:19500, smer:"in", popis:"Monika Urbanová — nájem 04/2026",        ucet:"123-3342080227/0100",najemnikId:10,mesicNajmu:"2026-04",typ:"najem"},
      // 2026 odchozí náklady
      {id:1250,datum:"2026-01-08", castka:10900,smer:"out",popis:"PRE – Pražská energetika",               ucet:"19-2784000277/0100",typ:"energie",faktura:null},
      {id:1251,datum:"2026-01-10", castka:5600, smer:"out",popis:"Plyn HM – trvalý příkaz",                ucet:"117671123/0300",   typ:"plyn",   faktura:null},
      {id:1252,datum:"2026-02-10", castka:5600, smer:"out",popis:"Plyn HM",                                ucet:"117671123/0300",   typ:"plyn",   faktura:null},
      {id:1253,datum:"2026-02-28", castka:10889,smer:"out",popis:"Oprava kotle",                           ucet:"1790166017/3030",  typ:"udrzba", faktura:null},
      {id:1254,datum:"2026-03-10", castka:5600, smer:"out",popis:"Plyn HM",                                ucet:"117671123/0300",   typ:"plyn",   faktura:null},
      {id:1255,datum:"2026-03-25", castka:2798, smer:"out",popis:"Pražské služby – komunální odpad",       ucet:"20001-7607091/0100",typ:"odpad", faktura:null},
      {id:1256,datum:"2026-04-01", castka:13260,smer:"out",popis:"Voda zálohy – trvalý příkaz",            ucet:"182-4000505031/0100",typ:"voda", faktura:null},
      // Nezatříděné — nemají najemnikId ani recognized typ (ukázka)
      {id:300,datum:"2025-03-19", castka:7500, smer:"in", popis:"PP AS – SML UO PLATBA VRACENA",         ucet:"117671123/0300",    typ:null, najemnikId:null},
      {id:301,datum:"2025-02-19", castka:7500, smer:"in", popis:"PP AS – SML UKONCENA PLATBA VRACENA",   ucet:"117671123/0300",    typ:null, najemnikId:null},
      {id:302,datum:"2025-01-15", castka:5600, smer:"in", popis:"PP AS – SML. UKONCENA PLATBA VRACENA",  ucet:"117671123/0300",    typ:null, najemnikId:null},
      {id:303,datum:"2025-12-05", castka:4000, smer:"in", popis:"Obv.soud Praha 6 – 7C 163/2025",        ucet:"3703-1924061/0710", typ:null, najemnikId:null},
    ],
  },
  { id:"mh", nazev:"Milady Horákové 65", adresa:"Milady Horákové 65, Praha 7", emoji:"🏗", color:C.purple, bytu:8, aktivnichNajemniku:0, mesicniPrijem:0, najemnici:[], vypis:[] },
  { id:"gl", nazev:"Glinkova 4",          adresa:"Glinkova 4, Praha 5",         emoji:"🏠", color:C.green,  bytu:6, aktivnichNajemniku:0, mesicniPrijem:0, najemnici:[], vypis:[] },
  { id:"ho", nazev:"Holečkova 68",        adresa:"Holečkova 68, Praha 5",       emoji:"🏘", color:C.orange, bytu:10,aktivnichNajemniku:0, mesicniPrijem:0, najemnici:[], vypis:[] },
];

// ═══════════════════════════════════════════════════════════════════════════════
// SHARED UI
// ═══════════════════════════════════════════════════════════════════════════════
function Tag({ color, children, small }) {
  return (
    <span style={{ background:`${color}22`, color, padding: small?"1px 7px":"2px 9px", borderRadius:20, fontSize: small?10:11, fontWeight:700, whiteSpace:"nowrap" }}>
      {children}
    </span>
  );
}
function Divider() { return <div style={{ width:1, height:20, background:C.border }}/>; }

// ═══════════════════════════════════════════════════════════════════════════════
// DOMOVSKÁ STRÁNKA — dlaždice nemovitostí
// ═══════════════════════════════════════════════════════════════════════════════
function HomePage({ domy, onSelect }) {
  const celkemPrijem = domy.reduce((s,d)=>s+d.mesicniPrijem,0);
  const celkemBytu   = domy.reduce((s,d)=>s+d.bytu,0);
  const celkemNaj    = domy.reduce((s,d)=>s+d.aktivnichNajemniku,0);

  return (
    <div style={{ maxWidth:1100, margin:"0 auto", padding:"32px 24px" }}>
      {/* Header souhrn */}
      <div style={{ marginBottom:36 }}>
        <div style={{ color:C.text, fontSize:26, fontWeight:800, marginBottom:4 }}>Portfolio nemovitostí</div>
        <div style={{ color:C.muted, fontSize:14 }}>Svítek Andrej · správa a přehled</div>
        <div style={{ display:"flex", gap:24, marginTop:18, flexWrap:"wrap" }}>
          {[
            ["Nemovitosti", domy.length, C.accent],
            ["Bytů celkem", celkemBytu, C.text],
            ["Aktivních nájemníků", celkemNaj, C.green],
            ["Měsíční příjem", fmt(celkemPrijem), C.green],
          ].map(([l,v,c])=>(
            <div key={l} style={{ borderLeft:`3px solid ${c}`, paddingLeft:14 }}>
              <div style={{ color:C.muted, fontSize:11, fontWeight:700, letterSpacing:.8, textTransform:"uppercase" }}>{l}</div>
              <div style={{ color:c, fontSize:22, fontWeight:800, fontFamily:"monospace", marginTop:2 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Dlaždice */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 }}>
        {domy.map(d => {
          const nezatridene = d.vypis.filter(t=>!t.typ && !t.najemnikId).length;
          const bezFaktury  = d.vypis.filter(t=>t.smer==="out" && t.faktura===null).length;
          const hasData = d.najemnici.length > 0;
          return (
            <div key={d.id} onClick={()=>onSelect(d.id)}
              style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:18, padding:26, cursor:"pointer",
                transition:"all .18s", position:"relative", overflow:"hidden" }}
              onMouseEnter={e=>{e.currentTarget.style.border=`1px solid ${d.color}88`;e.currentTarget.style.background=C.cardHov;}}
              onMouseLeave={e=>{e.currentTarget.style.border=`1px solid ${C.border}`;e.currentTarget.style.background=C.card;}}>

              {/* Barevný accent pruh */}
              <div style={{ position:"absolute", top:0, left:0, right:0, height:3, background:`linear-gradient(90deg, ${d.color}, ${d.color}44)`, borderRadius:"18px 18px 0 0" }}/>

              {/* Emoji + název */}
              <div style={{ display:"flex", alignItems:"flex-start", gap:14, marginBottom:18 }}>
                <div style={{ width:52, height:52, borderRadius:14, background:`${d.color}22`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:26, flexShrink:0 }}>
                  {d.emoji}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ color:C.text, fontWeight:800, fontSize:17, lineHeight:1.2 }}>{d.nazev}</div>
                  <div style={{ color:C.muted, fontSize:12, marginTop:3 }}>{d.adresa}</div>
                </div>
              </div>

              {/* Statistiky */}
              {hasData ? (
                <>
                  <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
                    {[
                      ["Bytů",d.bytu,C.muted],
                      ["Nájemníků",d.aktivnichNajemniku,d.color],
                      ["Měs. příjem",fmt(d.mesicniPrijem),C.green],
                      ["Transakcí",d.vypis.length,C.muted],
                    ].map(([l,v,c])=>(
                      <div key={l} style={{ background:C.surface, borderRadius:10, padding:"9px 12px" }}>
                        <div style={{ color:C.dim, fontSize:10, fontWeight:700, textTransform:"uppercase", letterSpacing:.6 }}>{l}</div>
                        <div style={{ color:c, fontWeight:800, fontSize:15, fontFamily:"monospace", marginTop:2 }}>{v}</div>
                      </div>
                    ))}
                  </div>
                  {/* Upozornění */}
                  <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                    {nezatridene > 0 && <Tag color={C.orange}>⚠ {nezatridene} nezatříděných</Tag>}
                    {bezFaktury > 0  && <Tag color={C.red}>📄 {bezFaktury} bez faktury</Tag>}
                    {nezatridene === 0 && bezFaktury === 0 && <Tag color={C.green}>✓ Vše v pořádku</Tag>}
                  </div>
                </>
              ) : (
                <div style={{ padding:"14px 0", color:C.dim, fontSize:13, textAlign:"center" }}>
                  <div style={{ fontSize:28, marginBottom:6 }}>📂</div>
                  Zatím bez dat — klikněte pro nahrání výpisu
                </div>
              )}

              {/* Šipka */}
              <div style={{ position:"absolute", bottom:20, right:20, color:d.color, fontSize:18, opacity:.5 }}>→</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// VÝPIS — BANKOVNÍ TRANSAKCE s fakturami
// ═══════════════════════════════════════════════════════════════════════════════
function VypisTab({ dum, onUpdate }) {
  const [filtrSmer, setFiltrSmer] = useState("vse");
  const [filtrTyp,  setFiltrTyp]  = useState("vse");
  const [filtrMes,  setFiltrMes]  = useState("vse");
  const [hledani,   setHledani]   = useState("");
  const [nahledId,  setNahledId]  = useState(null);
  const [editId,    setEditId]    = useState(null);
  const [editData,  setEditData]  = useState({});

  const transakce = dum.vypis;
  const najemnici = dum.najemnici;

  // Nezatříděné = příchozí bez najemnikId nebo odchozí bez typ
  const isNezatridena = t => !t.typ && !t.najemnikId;

  const mesice = [...new Set(transakce.map(t=>t.datum.substring(0,7)))].sort().reverse();

  const filtered = transakce
    .filter(t => {
      if (filtrSmer !== "vse" && t.smer !== filtrSmer) return false;
      if (filtrTyp  === "nezatridene" && !isNezatridena(t)) return false;
      if (filtrTyp !== "vse" && filtrTyp !== "nezatridene" && t.typ !== filtrTyp) return false;
      if (filtrMes  !== "vse" && !t.datum.startsWith(filtrMes)) return false;
      if (hledani && !t.popis.toLowerCase().includes(hledani.toLowerCase())) return false;
      return true;
    })
    .sort((a,b)=>b.datum.localeCompare(a.datum));

  const sumIn  = filtered.filter(t=>t.smer==="in").reduce((s,t)=>s+t.castka,0);
  const sumOut = filtered.filter(t=>t.smer==="out").reduce((s,t)=>s+t.castka,0);
  const nezatrideneCount = transakce.filter(isNezatridena).length;
  const bezFakturyCount  = transakce.filter(t=>t.smer==="out"&&t.faktura===null).length;

  // Upload faktury
  const handleUpload = (id, file) => {
    if (!file || file.type !== "application/pdf") return;
    const url = URL.createObjectURL(file);
    onUpdate(dum.id, prev => prev.map(t => t.id===id ? {...t, faktura:{filename:file.name,url,nahrano:new Date().toLocaleDateString("cs-CZ")}} : t));
  };

  // Uložit edit (typ + najemnikId)
  const saveEdit = (id) => {
    onUpdate(dum.id, prev => prev.map(t => t.id===id ? {...t, ...editData} : t));
    setEditId(null);
  };

  const nahled = nahledId ? transakce.find(t=>t.id===nahledId) : null;
  const inp = {background:C.surface,border:`1px solid ${C.borderL}`,borderRadius:6,padding:"4px 8px",color:C.text,fontSize:12,outline:"none"};

  return (
    <div>
      {/* Stat row */}
      <div style={{ display:"flex", gap:10, marginBottom:18, flexWrap:"wrap" }}>
        {[
          ["Příchozí",  fmt(transakce.filter(t=>t.smer==="in").reduce((s,t)=>s+t.castka,0)),  C.green,  transakce.filter(t=>t.smer==="in").length+" plateb"],
          ["Odchozí",   fmt(transakce.filter(t=>t.smer==="out").reduce((s,t)=>s+t.castka,0)), C.red,    transakce.filter(t=>t.smer==="out").length+" plateb"],
          ["Nezatříděné",nezatrideneCount,                                                     C.orange, "vyžadují pozornost"],
          ["Bez faktury",bezFakturyCount,                                                      bezFakturyCount>0?C.orange:C.green,"odchozí platby"],
        ].map(([l,v,c,sub])=>(
          <div key={l} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:11,padding:"12px 16px",flex:1,minWidth:120 }}>
            <div style={{ color:C.dim,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:4 }}>{l}</div>
            <div style={{ color:c,fontSize:18,fontWeight:800,fontFamily:"monospace" }}>{v}</div>
            <div style={{ color:C.dim,fontSize:10,marginTop:2 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Filtry */}
      <div style={{ display:"flex", gap:8, marginBottom:14, flexWrap:"wrap", alignItems:"center" }}>
        <input value={hledani} onChange={e=>setHledani(e.target.value)} placeholder="🔍 Hledat…"
          style={{...inp, padding:"7px 12px", minWidth:160}}/>
        <select value={filtrMes} onChange={e=>setFiltrMes(e.target.value)} style={{...inp,padding:"7px 10px",cursor:"pointer"}}>
          <option value="vse">Všechny měsíce</option>
          {mesice.map(m=><option key={m} value={m}>{mesicFull(m)}</option>)}
        </select>
        <Divider/>
        {[["vse","Vše"],["in","Příchozí"],["out","Odchozí"]].map(([k,l])=>(
          <button key={k} onClick={()=>setFiltrSmer(k)} style={{
            padding:"6px 12px",borderRadius:7,border:`1px solid ${filtrSmer===k?C.accent:C.border}`,
            background:filtrSmer===k?C.accentS:"transparent",color:filtrSmer===k?C.accent:C.muted,
            cursor:"pointer",fontSize:12,fontWeight:700}}>
            {k==="in"?"↑ ":k==="out"?"↓ ":""}{l}
          </button>
        ))}
        <Divider/>
        <button onClick={()=>setFiltrTyp("nezatridene")} style={{
          padding:"6px 12px",borderRadius:7,
          border:`1px solid ${filtrTyp==="nezatridene"?C.orange:C.border}`,
          background:filtrTyp==="nezatridene"?C.orangeS:"transparent",
          color:filtrTyp==="nezatridene"?C.orange:C.muted,cursor:"pointer",fontSize:12,fontWeight:700}}>
          ⚠ Nezatříděné {nezatrideneCount>0&&`(${nezatrideneCount})`}
        </button>
        <button onClick={()=>setFiltrTyp("vse")} style={{
          padding:"6px 12px",borderRadius:7,border:`1px solid ${filtrTyp==="vse"?C.accent:C.border}`,
          background:filtrTyp==="vse"?C.accentS:"transparent",color:filtrTyp==="vse"?C.accent:C.muted,
          cursor:"pointer",fontSize:12,fontWeight:700}}>Vše</button>
        {Object.entries(TYP).slice(0,5).map(([k,t])=>(
          <button key={k} onClick={()=>setFiltrTyp(k)} style={{
            padding:"6px 12px",borderRadius:7,border:`1px solid ${filtrTyp===k?t.color:C.border}`,
            background:filtrTyp===k?`${t.color}22`:"transparent",color:filtrTyp===k?t.color:C.muted,
            cursor:"pointer",fontSize:11,fontWeight:700}}>
            {t.icon} {t.label}
          </button>
        ))}
        <div style={{marginLeft:"auto",color:C.dim,fontSize:11}}>{filtered.length} zázn. · ↑{fmt(sumIn)} · ↓{fmt(sumOut)}</div>
      </div>

      {/* Tabulka + náhled */}
      <div style={{ display:"grid", gridTemplateColumns: nahled ? "1fr 400px" : "1fr", gap:16, alignItems:"start" }}>
        <div style={{ borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
          <table style={{ borderCollapse:"collapse",width:"100%",fontSize:12 }}>
            <thead>
              <tr style={{ background:C.surface }}>
                {["Datum","Popis / účet","Typ / kategorie","Částka","Stav",""].map(h=>(
                  <th key={h} style={{ padding:"9px 12px",color:C.dim,fontWeight:700,fontSize:10,textTransform:"uppercase",letterSpacing:.6,textAlign:h==="Částka"?"right":"left",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((t, ri) => {
                const nezatr = isNezatridena(t);
                const ti = t.typ ? (TYP[t.typ]||TYP.ostatni) : null;
                const najemnik = t.najemnikId ? najemnici.find(n=>n.id===t.najemnikId) : null;
                const isEdit = editId===t.id;
                const isNahled = nahledId===t.id;
                const rowBg = nezatr ? `${C.orange}11` : isNahled ? C.accentS : ri%2===0 ? C.card : C.surface;

                return (
                  <tr key={t.id} style={{ background:rowBg, borderLeft: nezatr ? `3px solid ${C.orange}` : "3px solid transparent" }}>
                    {/* Datum */}
                    <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" }}>
                      <div style={{ color:C.muted,fontSize:11 }}>{t.datum}</div>
                    </td>
                    {/* Popis */}
                    <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,maxWidth:280 }}>
                      <div style={{ color: nezatr ? C.orange : C.text, fontWeight:600, marginBottom:2 }}>
                        {nezatr && <span style={{ marginRight:5 }}>⚠</span>}
                        {t.popis}
                      </div>
                      <div style={{ color:C.dim,fontSize:10 }}>{t.ucet}</div>
                      {najemnik && (
                        <div style={{ marginTop:3 }}>
                          <Tag color={C.accent} small>{najemnik.jmeno} · {najemnik.byt}</Tag>
                        </div>
                      )}
                    </td>
                    {/* Typ / edit */}
                    <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" }}>
                      {isEdit ? (
                        <div style={{ display:"flex",flexDirection:"column",gap:5 }}>
                          <select style={inp} value={editData.typ||""} onChange={e=>setEditData(d=>({...d,typ:e.target.value||null}))}>
                            <option value="">— nezatříděno —</option>
                            {Object.entries(TYP).map(([k,v])=><option key={k} value={k}>{v.icon} {v.label}</option>)}
                          </select>
                          <select style={inp} value={editData.najemnikId||""} onChange={e=>setEditData(d=>({...d,najemnikId:+e.target.value||null}))}>
                            <option value="">— bez nájemníka —</option>
                            {najemnici.map(n=><option key={n.id} value={n.id}>{n.jmeno} ({n.byt})</option>)}
                          </select>
                        </div>
                      ) : (
                        <div style={{ display:"flex",flexDirection:"column",gap:4 }}>
                          {ti ? <Tag color={ti.color}>{ti.icon} {ti.label}</Tag> : <Tag color={C.orange}>⚠ Nezatříděno</Tag>}
                          {t.smer==="in" && !najemnik && !nezatr && <Tag color={C.muted} small>bez nájemníka</Tag>}
                        </div>
                      )}
                    </td>
                    {/* Částka */}
                    <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,textAlign:"right",whiteSpace:"nowrap" }}>
                      <span style={{ color:t.smer==="in"?C.green:C.red,fontFamily:"monospace",fontWeight:800,fontSize:14 }}>
                        {t.smer==="in"?"+":"−"}{fmt(t.castka)}
                      </span>
                    </td>
                    {/* Faktura (jen out) */}
                    <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" }}>
                      {t.smer==="out" ? (
                        t.faktura ? (
                          <button onClick={()=>setNahledId(isNahled?null:t.id)}
                            style={{ background:C.greenS,color:C.green,border:"none",borderRadius:20,padding:"2px 9px",fontSize:10,fontWeight:700,cursor:"pointer" }}>
                            📄 {t.faktura.filename.length>14?t.faktura.filename.substring(0,12)+"…":t.faktura.filename}
                          </button>
                        ) : (
                          <label style={{ cursor:"pointer" }}>
                            <input type="file" accept=".pdf" style={{ display:"none" }} onChange={e=>handleUpload(t.id,e.target.files[0])}/>
                            <span style={{ background:C.orangeS,color:C.orange,padding:"2px 9px",borderRadius:20,fontSize:10,fontWeight:700,border:`1px dashed ${C.orange}55`,cursor:"pointer" }}>
                              + Faktura
                            </span>
                          </label>
                        )
                      ) : (
                        <span style={{ color:C.dim,fontSize:10 }}>—</span>
                      )}
                    </td>
                    {/* Akce */}
                    <td style={{ padding:"9px 10px",borderBottom:`1px solid ${C.border}`,whiteSpace:"nowrap" }}>
                      {isEdit ? (
                        <div style={{ display:"flex",gap:4 }}>
                          <button onClick={()=>saveEdit(t.id)} style={{ padding:"3px 9px",borderRadius:6,border:"none",background:C.green,color:"#000",fontWeight:800,fontSize:11,cursor:"pointer" }}>✓</button>
                          <button onClick={()=>setEditId(null)} style={{ padding:"3px 7px",borderRadius:6,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer" }}>✕</button>
                        </div>
                      ) : (
                        <div style={{ display:"flex",gap:4 }}>
                          <button onClick={()=>{setEditId(t.id);setEditData({typ:t.typ,najemnikId:t.najemnikId});}}
                            style={{ padding:"3px 8px",borderRadius:6,border:`1px solid ${C.borderL}`,background:"transparent",color:C.muted,fontSize:10,cursor:"pointer" }}>
                            ✏
                          </button>
                          {t.smer==="out" && t.faktura && (
                            <a href={t.faktura.url} target="_blank" rel="noreferrer"
                              style={{ padding:"3px 8px",borderRadius:6,border:`1px solid ${C.purple}55`,background:C.purpleS,color:C.purple,fontSize:10,textDecoration:"none",fontWeight:700 }}>
                              👁
                            </a>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr style={{ background:C.surface,borderTop:`2px solid ${C.borderL}` }}>
                <td colSpan={3} style={{ padding:"9px 12px",color:C.text,fontWeight:800 }}>Zobrazeno {filtered.length} transakcí</td>
                <td style={{ padding:"9px 12px",textAlign:"right",fontFamily:"monospace",fontWeight:800 }}>
                  <span style={{ color:C.green }}>+{fmt(sumIn)}</span>
                  <span style={{ color:C.dim,margin:"0 4px" }}>/</span>
                  <span style={{ color:C.red }}>−{fmt(sumOut)}</span>
                </td>
                <td colSpan={2}/>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Náhled faktury */}
        {nahled?.faktura && (
          <div style={{ background:C.card,border:`1px solid ${C.accent}`,borderRadius:14,overflow:"hidden",position:"sticky",top:20 }}>
            <div style={{ background:C.surface,padding:"11px 15px",borderBottom:`1px solid ${C.border}`,display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <div>
                <div style={{ color:C.text,fontWeight:700,fontSize:13 }}>{nahled.popis}</div>
                <div style={{ color:C.muted,fontSize:11,marginTop:1 }}>{nahled.datum} · {fmt(nahled.castka)}</div>
              </div>
              <div style={{ display:"flex",gap:6 }}>
                <a href={nahled.faktura.url} target="_blank" rel="noreferrer"
                  style={{ padding:"5px 10px",borderRadius:7,background:C.purpleS,color:C.purple,border:`1px solid ${C.purple}44`,fontSize:11,fontWeight:700,textDecoration:"none" }}>↗ Otevřít</a>
                <button onClick={()=>setNahledId(null)} style={{ background:"none",border:"none",color:C.muted,cursor:"pointer",fontSize:18 }}>✕</button>
              </div>
            </div>
            <iframe src={nahled.faktura.url} style={{ width:"100%",height:500,border:"none",display:"block" }} title="Náhled faktury"/>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// NÁJEMNÍCI TAB — roční statistiky + editace
// ═══════════════════════════════════════════════════════════════════════════════

// Pomocné: generuj měsíce daného roku
const rokMesice = rok => Array.from({length:12},(_,i)=>`${rok}-${String(i+1).padStart(2,"0")}`);

// Je nájemník aktivní v daném měsíci?
const aktivniV = (n, mes) => n.od <= mes && (!n.do || n.do >= mes);

// Platby nájemníka za daný měsíc (dle mesicNajmu na transakci)
const platbyZaMesic = (vypis, najemnikId, mes) =>
  vypis.filter(t => t.smer==="in" && t.najemnikId===najemnikId && t.mesicNajmu===mes && t.typ!=="kauce");

// Stav platby v měsíci
const stavMesice = (vypis, n, mes) => {
  if (!aktivniV(n, mes)) return "neaktivni";
  const pl = platbyZaMesic(vypis, n.id, mes);
  const suma = pl.reduce((s,t)=>s+t.castka,0);
  const ocek = n.najem + n.zaloha;
  if (pl.length === 0) return "chybi";
  if (suma >= ocek * 0.99) return "ok";
  return "chyba";
};

const STAV_BARVA = { ok:C.green, chyba:C.orange, chybi:C.red, neaktivni:null };
const STAV_LABEL = { ok:"Uhrazeno", chyba:"Chybná výše", chybi:"Chybí platba", neaktivni:"—" };
const MON_SHORT  = ["","Led","Ún","Bř","Dub","Kvě","Čvn","Čvc","Srp","Zář","Říj","Lis","Pro"];

function NajemniciTab({ dum, onUpdateNajemnici }) {
  const [rok,     setRok]     = useState(2026);
  const [editId,  setEditId]  = useState(null);
  const [editData,setEditData]= useState({});
  const [detailN, setDetailN] = useState(null); // rozbalený nájemník

  const mesice = rokMesice(rok);
  const inp = { background:C.surface, border:`1px solid ${C.borderL}`, borderRadius:6,
                padding:"5px 8px", color:C.text, fontSize:12, outline:"none" };

  const saveEdit = () => {
    onUpdateNajemnici(dum.id, ns =>
      ns.map(n => n.id===editId ? {...n,...editData, najem:+editData.najem||0, zaloha:+editData.zaloha||0} : n)
    );
    setEditId(null);
  };

  if (!dum.najemnici.length)
    return <div style={{color:C.muted,padding:40,textAlign:"center"}}>Pro tuto nemovitost zatím nejsou zadáni nájemníci.</div>;

  // Nájemníci aktivní alespoň v jednom měsíci roku
  const aktivniNajemnici = dum.najemnici.filter(n => mesice.some(m => aktivniV(n, m)));

  // Celkové statistiky roku
  const rokStats = aktivniNajemnici.map(n => {
    const aktMesice = mesice.filter(m => aktivniV(n, m));
    const ocekavano = aktMesice.length * (n.najem + n.zaloha);
    const zaplaceno = dum.vypis
      .filter(t => t.smer==="in" && t.najemnikId===n.id && t.mesicNajmu?.startsWith(String(rok)) && t.typ!=="kauce")
      .reduce((s,t)=>s+t.castka, 0);
    const prob = aktMesice.filter(m => stavMesice(dum.vypis,n,m) !== "ok").length;
    return { n, aktMesice, ocekavano, zaplaceno, rozdil: zaplaceno-ocekavano, prob };
  });

  const celkemOcek  = rokStats.reduce((s,r)=>s+r.ocekavano,0);
  const celkemZapl  = rokStats.reduce((s,r)=>s+r.zaplaceno,0);
  const celkemProb  = rokStats.reduce((s,r)=>s+r.prob,0);

  // Dnešní měsíc pro "budoucí" indikaci
  const dnesMes = new Date().toISOString().substring(0,7);

  return (
    <div>
      {/* ── Přepínač roku ── */}
      <div style={{display:"flex", gap:8, alignItems:"center", marginBottom:20}}>
        <div style={{background:C.surface, border:`1px solid ${C.border}`, borderRadius:10, padding:4, display:"flex", gap:3}}>
          {[2026,2025].map(r => (
            <button key={r} onClick={()=>{setRok(r);setDetailN(null);}} style={{
              padding:"7px 22px", borderRadius:8, border:"none", cursor:"pointer",
              fontWeight:800, fontSize:14,
              background: rok===r ? C.accent : "transparent",
              color:       rok===r ? "#fff"   : C.muted,
              transition:"all .15s",
            }}>{r}</button>
          ))}
        </div>
        <div style={{display:"flex", gap:16, marginLeft:16}}>
          {[
            ["Očekáváno",  fmt(celkemOcek),  C.muted],
            ["Přijato",    fmt(celkemZapl),  C.green],
            ["Rozdíl",     fmt(celkemZapl-celkemOcek), celkemZapl>=celkemOcek?C.green:C.red],
            ["Problémy",   celkemProb+" měs.", celkemProb>0?C.orange:C.green],
          ].map(([l,v,c])=>(
            <div key={l} style={{borderLeft:`2px solid ${C.border}`,paddingLeft:12}}>
              <div style={{color:C.dim,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.7}}>{l}</div>
              <div style={{color:c,fontWeight:800,fontSize:14,fontFamily:"monospace"}}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Hlavní tabulka ── */}
      <div style={{borderRadius:13, border:`1px solid ${C.border}`, overflow:"hidden", marginBottom: detailN ? 20 : 0}}>
        <table style={{borderCollapse:"collapse", width:"100%", fontSize:12}}>
          <thead>
            <tr style={{background:C.surface}}>
              {/* Fixní sloupce */}
              <th style={{padding:"10px 14px", textAlign:"left", color:C.dim, fontWeight:700, fontSize:10, textTransform:"uppercase", letterSpacing:.7, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap", minWidth:180}}>Nájemník</th>
              <th style={{padding:"10px 10px", textAlign:"right", color:C.dim, fontWeight:700, fontSize:10, textTransform:"uppercase", letterSpacing:.7, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap"}}>Nájem+zál.</th>
              {/* Měsíce */}
              {mesice.map(m => (
                <th key={m} style={{padding:"10px 4px", textAlign:"center", color: m>dnesMes?C.dim:C.muted, fontWeight:700, fontSize:10, borderBottom:`1px solid ${C.border}`, minWidth:36, whiteSpace:"nowrap"}}>
                  {MON_SHORT[+m.split("-")[1]]}
                </th>
              ))}
              {/* Agregace */}
              <th style={{padding:"10px 10px", textAlign:"right", color:C.dim, fontWeight:700, fontSize:10, textTransform:"uppercase", letterSpacing:.7, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap"}}>Přijato</th>
              <th style={{padding:"10px 10px", textAlign:"right", color:C.dim, fontWeight:700, fontSize:10, textTransform:"uppercase", letterSpacing:.7, borderBottom:`1px solid ${C.border}`, whiteSpace:"nowrap"}}>Rozdíl</th>
              <th style={{padding:"10px 10px", borderBottom:`1px solid ${C.border}`, minWidth:70}}></th>
            </tr>
          </thead>
          <tbody>
            {rokStats.map(({n, aktMesice, ocekavano, zaplaceno, rozdil, prob}, ri) => {
              const isEdit   = editId === n.id;
              const isDetail = detailN === n.id;
              const rowBg    = isDetail ? C.accentS : ri%2===0 ? C.card : C.surface;

              return (
                <>
                  <tr key={n.id} style={{background: rowBg, cursor:"pointer"}}
                    onClick={() => !isEdit && setDetailN(isDetail ? null : n.id)}>

                    {/* Nájemník */}
                    <td style={{padding:"9px 14px", borderBottom:`1px solid ${C.border}`, verticalAlign:"middle"}}>
                      {isEdit ? (
                        <div style={{display:"flex",gap:5,flexDirection:"column"}} onClick={e=>e.stopPropagation()}>
                          <input style={{...inp,width:"100%"}} value={editData.jmeno} onChange={e=>setEditData(d=>({...d,jmeno:e.target.value}))} placeholder="Jméno"/>
                          <input style={{...inp,width:"100%"}} value={editData.byt}   onChange={e=>setEditData(d=>({...d,byt:e.target.value}))}   placeholder="Byt"/>
                        </div>
                      ) : (
                        <div>
                          <div style={{color: isDetail?C.accent:C.text, fontWeight:700, fontSize:13}}>{n.jmeno}</div>
                          <div style={{display:"flex",gap:6,marginTop:3,flexWrap:"wrap"}}>
                            <span style={{color:C.dim,fontSize:10}}>{n.byt}</span>
                            {!n.aktivni && <span style={{background:C.redS,color:C.red,fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:20}}>ukončen</span>}
                            {prob>0 && <span style={{background:C.orangeS,color:C.orange,fontSize:9,fontWeight:700,padding:"1px 6px",borderRadius:20}}>⚠ {prob} problém{prob>1?"y":""}</span>}
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Nájem+záloha */}
                    <td style={{padding:"9px 10px", borderBottom:`1px solid ${C.border}`, textAlign:"right", verticalAlign:"middle"}} onClick={e=>isEdit&&e.stopPropagation()}>
                      {isEdit ? (
                        <div style={{display:"flex",gap:4,flexDirection:"column",alignItems:"flex-end"}}>
                          <input style={{...inp,width:90,textAlign:"right",color:C.green}} type="number" value={editData.najem}  onChange={e=>setEditData(d=>({...d,najem:e.target.value}))} placeholder="Nájem"/>
                          <input style={{...inp,width:90,textAlign:"right",color:C.blue}}  type="number" value={editData.zaloha} onChange={e=>setEditData(d=>({...d,zaloha:e.target.value}))} placeholder="Záloha"/>
                        </div>
                      ) : (
                        <div>
                          <div style={{color:C.green,fontFamily:"monospace",fontWeight:800,fontSize:13}}>{fmt(n.najem)}</div>
                          {n.zaloha>0 && <div style={{color:C.blue,fontFamily:"monospace",fontSize:11}}>+{fmt(n.zaloha)}</div>}
                        </div>
                      )}
                    </td>

                    {/* Buňky měsíců */}
                    {mesice.map(mes => {
                      const stav = stavMesice(dum.vypis, n, mes);
                      const fg   = STAV_BARVA[stav];
                      const pl   = platbyZaMesic(dum.vypis, n.id, mes);
                      const suma = pl.reduce((s,t)=>s+t.castka,0);
                      const jeBudouci = mes > dnesMes;

                      if (stav === "neaktivni") return (
                        <td key={mes} style={{padding:3,borderBottom:`1px solid ${C.border}`,textAlign:"center"}}>
                          <span style={{color:C.dim,fontSize:11}}>–</span>
                        </td>
                      );

                      return (
                        <td key={mes} style={{padding:3, borderBottom:`1px solid ${C.border}`, textAlign:"center"}}
                          onClick={e=>{e.stopPropagation(); if(!isEdit) setDetailN(n.id);}}>
                          <div style={{
                            width:32, height:32, borderRadius:7, margin:"0 auto",
                            background: jeBudouci ? C.surface : stav==="ok" ? C.greenS : stav==="chyba" ? C.orangeS : C.redS,
                            border: `1px solid ${jeBudouci ? C.border : fg+"44"}`,
                            display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center",
                            cursor:"pointer", transition:"all .12s",
                          }}>
                            {jeBudouci ? (
                              <span style={{color:C.dim,fontSize:9}}>-</span>
                            ) : (
                              <>
                                <span style={{color:fg,fontSize:11,fontWeight:800,lineHeight:1}}>
                                  {stav==="ok"?"✓":stav==="chyba"?"!":"✗"}
                                </span>
                                {suma>0 && <span style={{color:fg,fontSize:7,fontFamily:"monospace",lineHeight:1,marginTop:1}}>{Math.round(suma/1000)}k</span>}
                              </>
                            )}
                          </div>
                        </td>
                      );
                    })}

                    {/* Přijato */}
                    <td style={{padding:"9px 10px",borderBottom:`1px solid ${C.border}`,textAlign:"right",verticalAlign:"middle"}}>
                      <div style={{color:C.green,fontFamily:"monospace",fontWeight:800,fontSize:13}}>{zaplaceno>0?fmt(zaplaceno):"—"}</div>
                      <div style={{color:C.dim,fontSize:10}}>z {fmt(ocekavano)}</div>
                    </td>

                    {/* Rozdíl */}
                    <td style={{padding:"9px 10px",borderBottom:`1px solid ${C.border}`,textAlign:"right",verticalAlign:"middle"}}>
                      <div style={{
                        color: rozdil===0?C.dim : rozdil>0?C.orange:C.red,
                        fontFamily:"monospace", fontWeight:700, fontSize:12
                      }}>
                        {rozdil===0 ? "OK" : (rozdil>0?"+":"")+fmt(rozdil)}
                      </div>
                    </td>

                    {/* Akce */}
                    <td style={{padding:"9px 10px",borderBottom:`1px solid ${C.border}`,verticalAlign:"middle"}} onClick={e=>e.stopPropagation()}>
                      {isEdit ? (
                        <div style={{display:"flex",gap:4}}>
                          <button onClick={saveEdit} style={{padding:"4px 10px",borderRadius:6,border:"none",background:C.green,color:"#000",fontWeight:800,fontSize:11,cursor:"pointer"}}>✓</button>
                          <button onClick={()=>setEditId(null)} style={{padding:"4px 8px",borderRadius:6,border:`1px solid ${C.border}`,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer"}}>✕</button>
                        </div>
                      ) : (
                        <button onClick={()=>{setEditId(n.id);setEditData({...n});setDetailN(null);}}
                          style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${C.borderL}`,background:"transparent",color:C.muted,fontSize:11,cursor:"pointer",fontWeight:700,whiteSpace:"nowrap"}}>
                          ✏ Upravit
                        </button>
                      )}
                    </td>
                  </tr>

                  {/* ── Rozbalený detail nájemníka ── */}
                  {isDetail && (
                    <tr key={`${n.id}-detail`}>
                      <td colSpan={mesice.length+5} style={{padding:0,borderBottom:`2px solid ${C.accent}44`}}>
                        <div style={{background:`${C.accentS}bb`, padding:"16px 20px"}}>

                          {/* Kontakt + info */}
                          <div style={{display:"flex",gap:20,marginBottom:16,flexWrap:"wrap"}}>
                            <div style={{background:C.card,borderRadius:10,padding:"10px 16px",flex:1,minWidth:160}}>
                              <div style={{color:C.dim,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:4}}>Číslo účtu</div>
                              <div style={{color:C.muted,fontFamily:"monospace",fontSize:12}}>{n.ucet||"—"}</div>
                            </div>
                            <div style={{background:C.card,borderRadius:10,padding:"10px 16px",flex:1,minWidth:120}}>
                              <div style={{color:C.dim,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:4}}>Aktivní</div>
                              <div style={{color:C.muted,fontSize:12}}>{n.od} → {n.do||"dosud"}</div>
                            </div>
                            {n.pozn && (
                              <div style={{background:C.orangeS,border:`1px solid ${C.orange}33`,borderRadius:10,padding:"10px 16px",flex:2}}>
                                <div style={{color:C.dim,fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:4}}>Poznámka</div>
                                <div style={{color:C.orange,fontSize:12}}>{n.pozn}</div>
                              </div>
                            )}
                          </div>

                          {/* Měsíční rozpis */}
                          <div style={{color:C.muted,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:.7,marginBottom:10}}>
                            Měsíční rozpis plateb — {rok}
                          </div>
                          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",gap:8}}>
                            {aktMesice.map(mes => {
                              const pl   = platbyZaMesic(dum.vypis, n.id, mes);
                              const suma = pl.reduce((s,t)=>s+t.castka,0);
                              const ocek = n.najem + n.zaloha;
                              const stav = stavMesice(dum.vypis, n, mes);
                              const fg   = STAV_BARVA[stav];
                              const jeBudouci = mes > dnesMes;
                              const [,mo] = mes.split("-");

                              return (
                                <div key={mes} style={{
                                  background:C.card, borderRadius:10, padding:"10px 13px",
                                  border:`1px solid ${jeBudouci?C.border:fg?fg+"33":C.border}`,
                                }}>
                                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:6}}>
                                    <span style={{color:C.text,fontWeight:700,fontSize:12}}>
                                      {MON_SHORT[+mo]} {rok}
                                    </span>
                                    {jeBudouci ? (
                                      <span style={{color:C.dim,fontSize:10}}>budoucí</span>
                                    ) : (
                                      <span style={{background:`${fg}22`,color:fg,fontSize:10,fontWeight:700,padding:"1px 7px",borderRadius:20}}>
                                        {STAV_LABEL[stav]}
                                      </span>
                                    )}
                                  </div>
                                  {!jeBudouci && (
                                    <>
                                      <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:3}}>
                                        <span style={{color:C.dim}}>Očekáváno</span>
                                        <span style={{color:C.muted,fontFamily:"monospace"}}>{fmt(ocek)}</span>
                                      </div>
                                      <div style={{display:"flex",justifyContent:"space-between",fontSize:12,fontWeight:700}}>
                                        <span style={{color:C.dim}}>Přijato</span>
                                        <span style={{color:suma>0?fg:C.dim,fontFamily:"monospace"}}>{suma>0?fmt(suma):"—"}</span>
                                      </div>
                                      {pl.map((t,i)=>(
                                        <div key={i} style={{marginTop:5,paddingTop:5,borderTop:`1px solid ${C.border}`,fontSize:10,color:C.dim}}>
                                          {t.datum} — {fmt(t.castka)}
                                          {suma!==ocek && suma>0 && <span style={{color:C.orange,marginLeft:4}}>Δ {fmt(suma-ocek)}</span>}
                                        </div>
                                      ))}
                                      {pl.length===0 && (
                                        <div style={{marginTop:5,fontSize:10,color:C.red}}>Žádná platba ve výpisu</div>
                                      )}
                                    </>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
          {/* Footer celkem */}
          <tfoot>
            <tr style={{background:C.surface,borderTop:`2px solid ${C.borderL}`}}>
              <td style={{padding:"10px 14px",color:C.text,fontWeight:800}}>Celkem {rok}</td>
              <td colSpan={mesice.length+1}></td>
              <td style={{padding:"10px 10px",textAlign:"right",color:C.green,fontFamily:"monospace",fontWeight:800}}>{fmt(celkemZapl)}</td>
              <td style={{padding:"10px 10px",textAlign:"right",fontFamily:"monospace",fontWeight:800,
                color:celkemZapl>=celkemOcek?C.green:C.red}}>
                {celkemZapl===celkemOcek?"OK":(celkemZapl>celkemOcek?"+":"")+fmt(celkemZapl-celkemOcek)}
              </td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Legenda */}
      <div style={{display:"flex",gap:16,marginTop:10,flexWrap:"wrap"}}>
        {[["ok","✓","Uhrazeno"],["chyba","!","Chybná výše"],["chybi","✗","Chybí platba"]].map(([s,ic,lb])=>(
          <div key={s} style={{display:"flex",gap:6,alignItems:"center"}}>
            <div style={{width:22,height:22,borderRadius:5,background:`${STAV_BARVA[s]}22`,border:`1px solid ${STAV_BARVA[s]}44`,display:"flex",alignItems:"center",justifyContent:"center",color:STAV_BARVA[s],fontSize:10,fontWeight:800}}>{ic}</div>
            <span style={{color:C.dim,fontSize:11}}>{lb}</span>
          </div>
        ))}
        <span style={{color:C.dim,fontSize:11,marginLeft:4}}>· kliknutím na řádek rozbalíte měsíční detail</span>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// DETAIL DOMU — podmenu Výpis / Nájemníci / Faktury
// ═══════════════════════════════════════════════════════════════════════════════
function DumDetail({ dum, onBack, onUpdateVypis, onUpdateNajemnici }) {
  const [podmenu, setPodmenu] = useState("vypis");

  const nezatr    = dum.vypis.filter(t=>!t.typ&&!t.najemnikId).length;
  const bezFaktur = dum.vypis.filter(t=>t.smer==="out"&&t.faktura===null).length;

  const podmenuitems = [
    { id:"vypis",    label:"Bankovní výpis", badge: nezatr > 0 ? nezatr : null, badgeColor: C.orange },
    { id:"najemnici",label:"Nájemníci",      badge: null },
    { id:"faktury",  label:"Faktury",        badge: bezFaktur > 0 ? bezFaktur : null, badgeColor: C.red },
  ];

  return (
    <div style={{ maxWidth:1300, margin:"0 auto", padding:"0 24px 32px" }}>
      {/* Breadcrumb + header domu */}
      <div style={{ display:"flex", alignItems:"center", gap:12, padding:"20px 0 18px", borderBottom:`1px solid ${C.border}`, marginBottom:22 }}>
        <button onClick={onBack} style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:9,padding:"6px 14px",color:C.muted,cursor:"pointer",fontWeight:700,fontSize:13,display:"flex",alignItems:"center",gap:6 }}>
          ← Zpět
        </button>
        <div style={{ width:40,height:40,borderRadius:11,background:`${dum.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20 }}>{dum.emoji}</div>
        <div>
          <div style={{ color:C.text,fontWeight:800,fontSize:18 }}>{dum.nazev}</div>
          <div style={{ color:C.muted,fontSize:12 }}>{dum.adresa}</div>
        </div>
        <div style={{ marginLeft:"auto", display:"flex", gap:16 }}>
          {nezatr > 0 && <Tag color={C.orange}>⚠ {nezatr} nezatříděných</Tag>}
          {bezFaktur > 0 && <Tag color={C.red}>📄 {bezFaktur} bez faktury</Tag>}
        </div>
      </div>

      {/* Podmenu */}
      <div style={{ display:"flex", gap:4, marginBottom:24, background:C.surface, borderRadius:12, padding:5, width:"fit-content", border:`1px solid ${C.border}` }}>
        {podmenuitems.map(item => (
          <button key={item.id} onClick={()=>setPodmenu(item.id)} style={{
            padding:"8px 20px", borderRadius:9, border:"none", cursor:"pointer", fontWeight:700, fontSize:13,
            background: podmenu===item.id ? dum.color : "transparent",
            color: podmenu===item.id ? "#fff" : C.muted,
            transition:"all .15s", position:"relative",
          }}>
            {item.label}
            {item.badge && (
              <span style={{ position:"absolute", top:2, right:4, background:item.badgeColor, color:"#fff", borderRadius:20, fontSize:9, fontWeight:800, padding:"1px 5px", lineHeight:1.4 }}>
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Obsah podmenu */}
      {podmenu === "vypis" && (
        <VypisTab dum={dum} onUpdate={onUpdateVypis}/>
      )}
      {podmenu === "najemnici" && (
        <NajemniciTab dum={dum} onUpdateNajemnici={onUpdateNajemnici}/>
      )}
      {podmenu === "faktury" && (
        <div>
          <div style={{ color:C.text,fontWeight:800,fontSize:16,marginBottom:16 }}>Přehled faktur — odchozí platby</div>
          <div style={{ borderRadius:12,border:`1px solid ${C.border}`,overflow:"hidden" }}>
            <table style={{ borderCollapse:"collapse",width:"100%",fontSize:12 }}>
              <thead>
                <tr style={{ background:C.surface }}>
                  {["Datum","Popis","Typ","Částka","Faktura"].map(h=>(
                    <th key={h} style={{ padding:"9px 12px",color:C.dim,fontWeight:700,fontSize:10,textTransform:"uppercase",letterSpacing:.6,textAlign:h==="Částka"?"right":"left",borderBottom:`1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dum.vypis.filter(t=>t.smer==="out").sort((a,b)=>b.datum.localeCompare(a.datum)).map((t,ri)=>{
                  const ti = t.typ ? (TYP[t.typ]||TYP.ostatni) : TYP.ostatni;
                  return (
                    <tr key={t.id} style={{ background:!t.faktura?`${C.orange}0a`:ri%2===0?C.card:C.surface, borderLeft:!t.faktura?`3px solid ${C.orange}55`:"3px solid transparent" }}>
                      <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,color:C.muted,fontSize:11 }}>{t.datum}</td>
                      <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,color:C.text,fontWeight:600 }}>{t.popis}</td>
                      <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}` }}><Tag color={ti.color}>{ti.icon} {ti.label}</Tag></td>
                      <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}`,textAlign:"right",color:C.red,fontFamily:"monospace",fontWeight:800 }}>−{fmt(t.castka)}</td>
                      <td style={{ padding:"9px 12px",borderBottom:`1px solid ${C.border}` }}>
                        {t.faktura ? (
                          <a href={t.faktura.url} target="_blank" rel="noreferrer" style={{ color:C.green,fontWeight:700,fontSize:11,textDecoration:"none" }}>📄 {t.faktura.filename}</a>
                        ) : (
                          <label style={{ cursor:"pointer" }}>
                            <input type="file" accept=".pdf" style={{ display:"none" }}
                              onChange={e=>{ const f=e.target.files[0]; if(!f)return; const url=URL.createObjectURL(f); onUpdateVypis(dum.id,prev=>prev.map(tx=>tx.id===t.id?{...tx,faktura:{filename:f.name,url,nahrano:new Date().toLocaleDateString("cs-CZ")}}:tx)); }}/>
                            <span style={{ background:C.orangeS,color:C.orange,padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,border:`1px dashed ${C.orange}55` }}>+ Nahrát PDF</span>
                          </label>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [domy, setDomy] = useState(INIT_DOMY);
  const [activeDumId, setActiveDumId] = useState(null);

  const activeDum = activeDumId ? domy.find(d=>d.id===activeDumId) : null;

  const handleUpdateVypis = (dumId, updater) => {
    setDomy(ds => ds.map(d => d.id===dumId ? {...d, vypis: updater(d.vypis)} : d));
  };
  const handleUpdateNajemnici = (dumId, updater) => {
    setDomy(ds => ds.map(d => d.id===dumId ? {...d, najemnici: updater(d.najemnici)} : d));
  };

  const celkemPrijem = domy.reduce((s,d)=>s+d.mesicniPrijem,0);
  const celkemNezatr = domy.reduce((s,d)=>s+d.vypis.filter(t=>!t.typ&&!t.najemnikId).length,0);

  return (
    <div style={{ minHeight:"100vh", background:C.bg, fontFamily:"'Inter','Segoe UI',sans-serif", color:C.text }}>
      <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box}body{margin:0}::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:${C.bg}}::-webkit-scrollbar-thumb{background:${C.border};border-radius:3px}input[type=number]::-webkit-inner-spin-button{opacity:.4}`}</style>

      {/* Topbar */}
      <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 24px", position:"sticky", top:0, zIndex:50 }}>
        <div style={{ maxWidth:1300, margin:"0 auto", display:"flex", alignItems:"center", gap:14, height:54 }}>
          <button onClick={()=>setActiveDumId(null)} style={{ display:"flex",alignItems:"center",gap:9,background:"none",border:"none",cursor:"pointer",padding:0 }}>
            <div style={{ width:28,height:28,borderRadius:7,background:C.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14 }}>🏘</div>
            <div style={{ fontWeight:800,fontSize:14,color:C.text }}>NáKo Správa</div>
          </button>

          {activeDum && (
            <>
              <span style={{ color:C.dim }}>›</span>
              <span style={{ color:C.muted, fontSize:13 }}>{activeDum.nazev}</span>
            </>
          )}

          <div style={{ marginLeft:"auto", display:"flex", gap:20, alignItems:"center" }}>
            <div style={{ borderLeft:`1px solid ${C.border}`, paddingLeft:16 }}>
              <div style={{ color:C.dim,fontSize:10 }}>Měs. příjem celkem</div>
              <div style={{ color:C.green,fontWeight:800,fontSize:13,fontFamily:"monospace" }}>{fmt(celkemPrijem)}</div>
            </div>
            {celkemNezatr > 0 && (
              <div style={{ background:C.orangeS,border:`1px solid ${C.orange}44`,borderRadius:8,padding:"4px 12px" }}>
                <span style={{ color:C.orange,fontWeight:700,fontSize:12 }}>⚠ {celkemNezatr} nezatříděných</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Obsah */}
      {!activeDum ? (
        <HomePage domy={domy} onSelect={setActiveDumId}/>
      ) : (
        <DumDetail
          dum={activeDum}
          onBack={()=>setActiveDumId(null)}
          onUpdateVypis={handleUpdateVypis}
          onUpdateNajemnici={handleUpdateNajemnici}
        />
      )}
    </div>
  );
}
