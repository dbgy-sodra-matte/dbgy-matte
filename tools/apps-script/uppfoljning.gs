/**
 * UPPFÖLJNING — gemensam motor för elev-, mentors- och EHT-mejl
 * ==============================================================
 * EN fil, samma i alla fyra kvitto-projekten (Omläsning Ma1b, Omläsning Ma1a,
 * Prövning Ma2a, Prövning Ma2b). Läggs in som EGEN skriptfil bredvid Kod.gs,
 * precis som tenta-av-info.gs. Rättar man något här rättas det överallt.
 *
 * Kvitto-filen (Kod.gs) beskriver sin kurs i ufIndata_(...) och anropar
 * ufKor_(ss, indata) sist i byggSammanstallning(). Allt annat sker här.
 *
 * VAD MOTORN GÖR VARJE TIMME
 *   1. Läser fliken Inställningar (skapas första gången, fylls i av läraren).
 *   2. Lägger till rader i fliken Utskick när något hänt som förtjänar ett mejl:
 *        Kom igång ............ eleven står på Klasslistan men har aldrig börjat
 *        Inaktiv .............. ingen checkpoint på 14 dagar (trappsteg 1, eleven)
 *        Mentor ............... 28 dagar, eller 14 dagar efter Kom igång (trappsteg 2)
 *        EHT .................. 42 dagar, eller 28 dagar efter Kom igång (trappsteg 3)
 *        Plan inför prov ...... Ma2: 14 dagar före ett provdatum, personlig lista över det som är kvar
 *        Påminnelse prov ...... Ma2: 5 dagar före ett provdatum
 *        Redo ................. alla checkpoints inför ett prov klara
 *        Grattis .............. läraren har markerat ett prov/område som klarat
 *        Veckobrev mentor ..... (valfritt) måndagar, en rad per mentor med läget för hens elever
 *   3. Skickar de rader läraren bockat i "Skicka" (läge Godkänn/Auto), eller
 *      markerar dem som skickade för hand (läge Länkar).
 *   4. Fyller i "Aktiv igen" när en elev som fått ett mejl gör en checkpoint efteråt —
 *      så ser man efter några veckor vilka mejl som faktiskt hjälper.
 *   5. Måndag morgon: ett veckoläge till lärarna (om en adress står i Inställningar).
 *
 * GRUNDREGLER (beslutade 2026-11-30, se rapporten)
 *   - Mejl till MENTOR och EHT kräver alltid att en lärare bockat i Skicka. Aldrig automatiskt.
 *   - Högst ett elevmejl per elev och vecka (påminnelsen före provet undantagen).
 *   - Inget skickas på kvällar och helger: bara måndag–fredag 07–18.
 *   - Första körningen skickar aldrig något automatiskt, och tar inte upp gamla
 *     "redo"/"grattis"-lägen — bara det som händer från och med nu.
 *   - Inga adresser i koden (repot är publikt). Kopia, EHT-adress m.m. står i
 *     fliken Inställningar i det personal-skyddade arket.
 *   - Skriptet skickar från kontot som äger triggern (läraren). Inget passerar
 *     någon extern tjänst — det är Googles egen MailApp i skolans Workspace.
 *
 * BEHÖRIGHET: MailApp kräver behörigheten "Skicka e-post som du". Efter första
 * inklistringen: kör byggSammanstallning en gång FÖR HAND och godkänn, annars
 * stannar timkörningen tills någon gjort det.
 *
 * Alla funktioner här har prefixet uf — Apps Script delar globalt namnutrymme
 * mellan filerna i ett projekt, och en namnkrock skuggar tyst den andra.
 */

var UF_FLIK = 'Utskick';
var UF_INST = 'Inställningar';
var UF_ZON = 'Europe/Stockholm';
var UF_DAG = 86400000;

// Kolumnerna i Utskick (1-baserade). Ändras ordningen måste ufkoll.js följa med.
var UF_KOL = {
  skapad: 1, elev: 2, typ: 3, till: 4, amne: 5, lank: 6, skicka: 7, skickat: 8,
  aktiv: 9, anteckning: 10, text: 11, nyckel: 12
};
var UF_HEAD = ['Skapad', 'Elev', 'Typ', 'Till', 'Ämne', '✉️ Mejlet', 'Skicka',
  'Skickat', 'Aktiv igen', 'Anteckning', 'Text (går att ändra före utskick)', 'nyckel'];

// Typerna. `till` avgör mottagare; `elev` = räknas mot elevens veckogräns; `manuell` = aldrig auto.
var UF_TYP = {
  start:   { namn: 'Kom igång',         till: 'elev',   prio: 1 },
  inaktiv: { namn: 'Inaktiv 14 d',      till: 'elev',   prio: 2 },
  plan:    { namn: 'Plan inför prov',   till: 'elev',   prio: 3 },
  redo:    { namn: 'Redo för prov',     till: 'elev',   prio: 4 },
  grattis: { namn: 'Grattis',           till: 'elev',   prio: 5 },
  pamin:   { namn: 'Påminnelse prov',   till: 'elev',   prio: 6 },
  mentor:  { namn: 'Mentor',            till: 'mentor', prio: 0 },
  eht:     { namn: 'EHT',               till: 'eht',    prio: 0 },
  mvecka:  { namn: 'Veckobrev mentor',  till: 'mentor', prio: 0 }
};

// ═════════════════════ INSTÄLLNINGAR ═════════════════════

/** Standardvärden och förklaringar. Första kolumnen är nyckeln läraren ser. */
var UF_STANDARD = [
  ['Utskicksläge', 'Godkänn',
   'Länkar = du öppnar varje mejl i Gmail och skickar själv. Godkänn = bocka Skicka, så skickas mejlet inom en timme. ' +
   'Auto = elevmejl skickas av sig själva (mentor och EHT kräver alltid din bock).'],
  ['Pausa nya utskick', 'Nej', 'Ja = inga nya rader skapas (t.ex. under lov). Redan bockade mejl skickas ändå.'],
  ['Avsändarnamn', 'Simon', 'Namnet under mejlen och i avsändarfältet.'],
  ['Kopia till', '', 'Adress som får kopia på alla mejl (t.ex. kollegan som delar kursen). Flera: separera med komma.'],
  ['EHT-adress', '', 'Vart EHT-mejlen går (elevhälsoteamets funktionsadress eller kurator). Tom = EHT-rader väntar.'],
  ['EHT-hälsning', '', 'Hur mejlet till EHT inleds, t.ex. "Hej Lena". Tom = "Hej".'],
  ['Stödtid', '', 'Visas i elevmejlen, t.ex. "onsdagar 12:30 i sal 304". Tom = "på stödtiden".'],
  ['Trappa (dagar)', '14/28/42', 'Dagar utan checkpoint innan elev / mentor / EHT får mejl.'],
  ['Provpåminnelser (dagar före)', '14/5', 'Ma2: när planen respektive påminnelsen skapas inför varje provdatum.'],
  ['Veckoläge till', '', 'Adress(er) som får veckoläget måndag morgon. Tom = inget veckoläge.'],
  ['Veckobrev till mentorer', 'Nej', 'Ja = varje måndag skapas en rad per mentor med läget för hens elever (kräver din bock).'],
  ['Senaste körning', '', 'Skrivs av systemet.']
];

function ufInstallningar_(ss) {
  var sh = ss.getSheetByName(UF_INST);
  if (!sh) {
    sh = ss.insertSheet(UF_INST);
    var rader = [['Inställning', 'Värde', 'Förklaring']].concat(UF_STANDARD);
    sh.getRange(1, 1, rader.length, 3).setValues(rader);
    sh.getRange(1, 1, 1, 3).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(1, 210); sh.setColumnWidth(2, 260); sh.setColumnWidth(3, 620);
    try {
      sh.getRange(2, 2).setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(['Länkar', 'Godkänn', 'Auto'], true).build());
      sh.getRange(3, 2).setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(['Nej', 'Ja'], true).build());
      sh.getRange(12, 2).setDataValidation(SpreadsheetApp.newDataValidation()
        .requireValueInList(['Nej', 'Ja'], true).build());
    } catch (e) { /* validering är ett skydd, inget krav */ }
  }
  var v = sh.getRange(1, 1, Math.max(sh.getLastRow(), 1), 2).getValues();
  var m = {};
  for (var i = 1; i < v.length; i++) m[('' + v[i][0]).trim()] = ('' + v[i][1]).trim();
  // Saknade nycklar (äldre ark) får standardvärdet.
  for (var s = 0; s < UF_STANDARD.length; s++) if (!(UF_STANDARD[s][0] in m)) m[UF_STANDARD[s][0]] = UF_STANDARD[s][1];

  var trappa = ufTal_(m['Trappa (dagar)'], [14, 28, 42]);
  var paminn = ufTal_(m['Provpåminnelser (dagar före)'], [14, 5]);
  var lage = /^l/i.test(m['Utskicksläge']) ? 'lankar' : /^a/i.test(m['Utskicksläge']) ? 'auto' : 'godkann';
  return {
    blad: sh,
    lage: lage,
    paus: /^j/i.test(m['Pausa nya utskick']),
    avsandare: m['Avsändarnamn'] || 'Simon',
    kopia: m['Kopia till'],
    eht: m['EHT-adress'],
    ehtHalsning: m['EHT-hälsning'] || 'Hej',
    stodtid: m['Stödtid'],
    trappa: trappa,
    planDagar: paminn[0], paminDagar: paminn[1],
    veckolage: m['Veckoläge till'],
    mentorVecka: /^j/i.test(m['Veckobrev till mentorer'])
  };
}

function ufTal_(s, std) {
  var t = ('' + (s || '')).split(/[^0-9]+/).filter(function (x) { return x; }).map(Number);
  return t.length >= std.length ? t.slice(0, std.length) : std;
}

// ═════════════════════ HUVUDFLÖDET ═════════════════════

/** Anropas sist i byggSammanstallning(). Får ALDRIG välta aggregeringen:
 *  kvittot är viktigare än mejlen, så allt fel fångas och skrivs i Inställningar. */
function ufKor_(ss, indata) {
  var inst = null;
  try {
    inst = ufInstallningar_(ss);
    var nu = indata.nu || new Date();
    var elever = ufElever_(ss, indata, nu);
    var blad = ufUtskicksblad_(ss);
    var befintliga = ufLasRader_(blad);
    var props = PropertiesService.getScriptProperties();
    var forsta = !props.getProperty('uf_start');
    var sett = ufSett_(props);

    var nya;
    if (UF_PLAN_NU) nya = ufPlanNu_(elever, befintliga, indata, inst, nu);
    else {
      nya = inst.paus ? [] : ufNyaRader_(elever, befintliga, indata, inst, nu, sett, forsta);
      if (!inst.paus && inst.mentorVecka) nya = nya.concat(ufMentorVecka_(elever, befintliga, indata, inst, nu));
    }
    if (UF_TORRKOR) { ufLoggaTorrt_(elever, nya, inst, forsta); return { nya: nya.length, skickade: 0, torr: true }; }
    ufFyllIEfterhand_(blad, befintliga, elever, indata, inst);
    if (nya.length) ufSkrivRader_(blad, nya, inst, forsta || UF_PLAN_NU, nu);
    if (forsta) props.setProperty('uf_start', ufIdag_(nu));
    ufSparaSett_(props, sett);

    var rader = ufLasRader_(blad);
    var skickade = ufSkicka_(blad, rader, inst, nu);
    ufAktivIgen_(blad, rader, elever);
    ufVeckolage_(ss, elever, rader, indata, inst, nu, props);

    ufStatus_(inst, ufTid_(nu) + ' · ' + nya.length + ' nya rader · ' + skickade + ' skickade');
    return { nya: nya.length, skickade: skickade };
  } catch (e) {
    try { Logger.log('Uppföljningen stannade: ' + e + (e.stack ? '\n' + e.stack : '')); } catch (e2) {}
    if (inst) ufStatus_(inst, 'FEL ' + ufTid_(new Date()) + ': ' + e);
    return { fel: '' + e };
  }
}

function ufStatus_(inst, text) {
  try {
    var v = inst.blad.getRange(1, 1, inst.blad.getLastRow(), 1).getValues();
    for (var i = 0; i < v.length; i++) if (v[i][0] === 'Senaste körning') { inst.blad.getRange(i + 1, 2).setValue(text); return; }
  } catch (e) {}
}

// ═════════════════════ ELEVERNA ═════════════════════

/** Bygger en lista med en post per elev: alla som gjort något + alla på Klasslistan.
 *  Allt som mejlen behöver räknas ut här, en gång. Ren funktion utom läsningen av flikarna. */
function ufElever_(ss, indata, nu) {
  var klass = ufKlasslista_(ss);
  var mentorer = ufMentorer_(ss, klass);
  var adresser = {};
  for (var e in indata.elever) adresser[e] = true;
  for (var k in klass) adresser[k] = true;
  var ut = [];
  for (var em in adresser) {
    var d = indata.elever[em] || { poang: {}, senastMs: null, klaradeMal: {} };
    ut.push(ufElev_(em, d, indata, nu, klass[em], mentorer[em]));
  }
  ut.sort(function (a, b) { return a.email < b.email ? -1 : 1; });
  return ut;
}

function ufElev_(email, d, indata, nu, klassrad, mentor) {
  var T = indata.troskel || 8;
  var klar = {}, klarade = 0;
  for (var i = 0; i < indata.delmoment.length; i++) {
    var dm = indata.delmoment[i];
    var v = d.poang ? d.poang[dm.namn] : null;
    klar[dm.namn] = v != null && v !== '' && Number(v) >= T;
    if (klar[dm.namn]) klarade++;
  }
  var malInfo = [];
  var allaKlara = indata.mal.length > 0;
  for (var m = 0; m < indata.mal.length; m++) {
    var mal = indata.mal[m];
    var dmMal = indata.delmoment.filter(function (x) { return mal.omraden.indexOf(x.omrade) >= 0; });
    var kvar = dmMal.filter(function (x) { return !klar[x.namn]; });
    var godk = !!(d.klaradeMal && d.klaradeMal[mal.namn]);
    if (!godk) allaKlara = false;
    malInfo.push({
      namn: mal.namn, godkand: godk, redo: !godk && kvar.length === 0 && dmMal.length > 0,
      klarade: dmMal.length - kvar.length, av: dmMal.length, kvar: kvar,
      nastaDatum: ufNastaDatum_(mal.datum || [], nu), datum: mal.datum || [],
      repUrl: mal.repUrl || ''
    });
  }
  // Nästa steg = första ej klarade delmomentet i det ej godkända provet vars nästa datum
  // kommer först (Ma2: Del 2 om två veckor slår Del 1 i februari). Utan datum (Ma1): kursordning.
  var nasta = null;
  var ordning = malInfo.filter(function (m) { return !m.godkand && m.kvar.length; })
    .sort(function (a, b) { return (a.nastaDatum || '9999') < (b.nastaDatum || '9999') ? -1
      : (a.nastaDatum || '9999') > (b.nastaDatum || '9999') ? 1 : 0; });
  if (ordning.length) nasta = ordning[0].kvar[0];
  var namn = (klassrad && klassrad.namn) || ufNamnUrAdress_(email);
  return {
    email: email, namn: namn, fornamn: namn.split(' ')[0],
    senastMs: d.senastMs || null,
    dagar: d.senastMs ? Math.floor((nu.getTime() - d.senastMs) / UF_DAG) : null,
    klarade: klarade, totalt: indata.delmoment.length,
    mal: malInfo, allaKlara: allaKlara, nasta: nasta,
    paKlasslista: !!klassrad, mentor: mentor || null
  };
}

function ufMalFor_(malInfo, mal, omrade) {
  for (var i = 0; i < mal.length; i++) if (mal[i].omraden.indexOf(omrade) >= 0) return malInfo[i];
  return null;
}

/** Första provdatum som är i dag eller senare (ISO-sträng), annars ''. */
function ufNastaDatum_(lista, nu) {
  var idag = ufIdag_(nu);
  for (var i = 0; i < lista.length; i++) if (lista[i] >= idag) return lista[i];
  return '';
}

/** Klasslista: A = e-post (eller delen före @), B = namn, C = mentor namn, D = mentor e-post (valfria). */
function ufKlasslista_(ss) {
  var ut = {};
  var sh = ss.getSheetByName('Klasslista');
  if (!sh || sh.getLastRow() < 2) return ut;
  var bredd = Math.max(2, Math.min(sh.getLastColumn ? sh.getLastColumn() : 4, 4));
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, bredd).getValues();
  for (var i = 0; i < v.length; i++) {
    var a = ufAdress_(v[i][0]);
    if (!a) continue;
    ut[a] = { namn: ('' + (v[i][1] || '')).trim(), mentorNamn: ('' + (v[i][2] || '')).trim(),
              mentorEpost: ('' + (v[i][3] || '')).trim() };
  }
  return ut;
}

function ufAdress_(s) {
  var a = ('' + (s || '')).trim().toLowerCase();
  if (!a || /\s/.test(a)) return '';
  return a.indexOf('@') < 0 ? a + '@ga.dbgy.se' : a;
}

/** Mentorer-fliken (A elev, B mentors namn, C mentors e-post) vinner över Klasslistans C/D. */
function ufMentorer_(ss, klass) {
  var ut = {};
  for (var k in klass) if (klass[k].mentorEpost) ut[k] = { namn: klass[k].mentorNamn, epost: klass[k].mentorEpost };
  var sh = ss.getSheetByName('Mentorer');
  if (!sh) {
    sh = ss.insertSheet('Mentorer');
    sh.getRange(1, 1, 1, 3).setValues([['Elevens e-post', 'Mentors namn', 'Mentors e-post']]).setFontWeight('bold');
    sh.getRange('A1').setNote('Fylls i för hand, en rad per elev. Mentorsmejlen i Utskick går hit. ' +
      'Alternativ: skriv mentorn i Klasslistans kolumn C (namn) och D (e-post).');
    sh.setFrozenRows(1);
    return ut;
  }
  if (sh.getLastRow() < 2) return ut;
  var v = sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues();
  for (var i = 0; i < v.length; i++) {
    var elev = ufAdress_(v[i][0]), ep = ('' + v[i][2]).trim();
    if (elev && ep) ut[elev] = { namn: ('' + v[i][1]).trim(), epost: ep };
  }
  return ut;
}

/** fornamn.efternamn@… → "Fornamn Efternamn". Utan å/ä/ö — fyll i Klasslistan för rätt namn. */
function ufNamnUrAdress_(email) {
  return email.split('@')[0].split(/[._]/).filter(function (s) { return s && !/^\d+$/.test(s); })
    .map(function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }).join(' ') || 'du';
}

// ═════════════════════ UTSKICK-FLIKEN ═════════════════════

function ufUtskicksblad_(ss) {
  var sh = ss.getSheetByName(UF_FLIK);
  if (sh && sh.getLastRow() >= 1) {
    var h = sh.getRange(1, 1, 1, 3).getValues()[0];
    // Oktoberversionen (en rad per elev och trappsteg) döps om och får stå kvar som logg.
    if (h[2] === 'Trappsteg') { sh.setName(UF_FLIK + ' (oktober)'); sh = null; }
  }
  if (!sh) {
    sh = ss.insertSheet(UF_FLIK);
    sh.getRange(1, 1, 1, UF_HEAD.length).setValues([UF_HEAD]).setFontWeight('bold');
    sh.getRange('A1').setNote(
      'Nya rader kommer av sig själva varje timme. Läs mejlet (klicka "Öppna" eller läs Text-kolumnen), ' +
      'ändra texten om du vill, och bocka Skicka.\n\n' +
      'Läge Godkänn/Auto: bockade rader skickas inom en timme (vardagar 07–18) och får tid i Skickat.\n' +
      'Läge Länkar: skicka själv från Gmail-länken och bocka sedan — då antecknas datumet.\n\n' +
      'Raderna skrivs aldrig över. Det här är också loggen över vad som skickats. ' +
      '"Aktiv igen" fylls i när eleven gjort en checkpoint efter mejlet. Läget ställs i fliken Inställningar.');
    sh.setFrozenRows(1);
    sh.setColumnWidth(UF_KOL.elev, 200); sh.setColumnWidth(UF_KOL.typ, 130);
    sh.setColumnWidth(UF_KOL.till, 190); sh.setColumnWidth(UF_KOL.amne, 260);
    sh.setColumnWidth(UF_KOL.lank, 90); sh.setColumnWidth(UF_KOL.skickat, 130);
    sh.setColumnWidth(UF_KOL.anteckning, 180); sh.setColumnWidth(UF_KOL.text, 320);
    sh.hideColumns(UF_KOL.nyckel);
  }
  return sh;
}

function ufLasRader_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var v = sh.getRange(2, 1, last - 1, UF_HEAD.length).getValues();
  var ut = [];
  for (var i = 0; i < v.length; i++) {
    var r = v[i];
    ut.push({
      rad: i + 2, skapad: ufIsoAv_(r[UF_KOL.skapad - 1]), elev: ('' + r[UF_KOL.elev - 1]).toLowerCase(),
      typ: '' + r[UF_KOL.typ - 1], till: ('' + r[UF_KOL.till - 1]).trim(), amne: '' + r[UF_KOL.amne - 1],
      skicka: r[UF_KOL.skicka - 1] === true, skickat: r[UF_KOL.skickat - 1],
      aktiv: r[UF_KOL.aktiv - 1], text: '' + r[UF_KOL.text - 1], nyckel: '' + r[UF_KOL.nyckel - 1]
    });
  }
  return ut;
}

/** Skapad-kolumnen kan komma tillbaka som Date (Sheets tolkar ISO-datum). */
function ufIsoAv_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, UF_ZON, 'yyyy-MM-dd');
  return ('' + v).slice(0, 10);
}

/** Nyckeltypen = andra fältet: "a@b|inaktiv|2026-11-02" → inaktiv, "a@b|mentor|start" → mentor. */
function ufTypAv_(nyckel) { return ('' + nyckel).split('|')[1] || ''; }

// ═════════════════════ VILKA RADER SKA TILL? ═════════════════════

function ufNyaRader_(elever, befintliga, indata, inst, nu, sett, forsta) {
  var finns = {}, senasteElevmejl = {}, startRad = {}, harTyp = {};
  for (var i = 0; i < befintliga.length; i++) {
    var b = befintliga[i];
    finns[b.nyckel] = true;
    var t = ufTypAv_(b.nyckel);
    harTyp[b.elev + '|' + t] = harTyp[b.elev + '|' + t] || [];
    harTyp[b.elev + '|' + t].push(b);
    if (UF_TYP[t] && UF_TYP[t].till === 'elev' && t !== 'pamin') {
      if (!senasteElevmejl[b.elev] || b.skapad > senasteElevmejl[b.elev]) senasteElevmejl[b.elev] = b.skapad;
    }
    if (t === 'start' && (!startRad[b.elev] || b.skapad < startRad[b.elev])) startRad[b.elev] = b.skapad;
  }
  var idag = ufIdag_(nu);
  var nya = [];

  for (var e = 0; e < elever.length; e++) {
    var el = elever[e];
    if (el.allaKlara) continue;
    var kandidater = [];   // elevmejl — högst ett per körning och vecka
    var ovriga = [];       // mentor/EHT — ingen veckogräns

    // Trappan för den som börjat men tystnat.
    if (el.senastMs) {
      var steg = el.dagar > inst.trappa[2] ? 3 : el.dagar > inst.trappa[1] ? 2 : el.dagar > inst.trappa[0] ? 1 : 0;
      var sd = Utilities.formatDate(new Date(el.senastMs), UF_ZON, 'yyyy-MM-dd');
      if (steg >= 1) kandidater.push({ typ: 'inaktiv', nyckel: el.email + '|inaktiv|' + sd });
      if (steg >= 2) ovriga.push({ typ: 'mentor', nyckel: el.email + '|mentor|inaktiv|' + sd, steg: 2, orsak: 'inaktiv' });
      if (steg >= 3) ovriga.push({ typ: 'eht', nyckel: el.email + '|eht|inaktiv|' + sd, steg: 3, orsak: 'inaktiv' });
    } else if (el.paKlasslista) {
      // Aldrig börjat. Trappan räknas från dagen då Kom igång-raden skapades.
      kandidater.push({ typ: 'start', nyckel: el.email + '|start' });
      if (startRad[el.email]) {
        var sedan = ufDagarMellan_(startRad[el.email], idag);
        if (sedan >= inst.trappa[0]) ovriga.push({ typ: 'mentor', nyckel: el.email + '|mentor|start', steg: 2, orsak: 'start' });
        if (sedan >= inst.trappa[1]) ovriga.push({ typ: 'eht', nyckel: el.email + '|eht|start', steg: 3, orsak: 'start' });
      }
    }

    for (var m = 0; m < el.mal.length; m++) {
      var mi = el.mal[m];
      // Grattis och Redo: bara övergångar som sker efter att motorn startats.
      if (mi.godkand) {
        var kg = el.email + '|grattis|' + mi.namn;
        if (forsta) sett[kg] = 1; else if (!sett[kg]) kandidater.push({ typ: 'grattis', nyckel: kg, mal: mi });
      } else if (mi.redo) {
        var kr = el.email + '|redo|' + mi.namn;
        if (forsta) sett[kr] = 1; else if (!sett[kr]) kandidater.push({ typ: 'redo', nyckel: kr, mal: mi });
      }
      // Provdatum (Ma2): plan 14 dagar före, påminnelse 5 dagar före.
      if (!mi.godkand && mi.nastaDatum) {
        var kvarDagar = ufDagarMellan_(idag, mi.nastaDatum);
        if (kvarDagar <= inst.planDagar && kvarDagar > inst.paminDagar)
          kandidater.push({ typ: 'plan', nyckel: el.email + '|plan|' + mi.namn + '|' + mi.nastaDatum, mal: mi, kvarDagar: kvarDagar });
        if (kvarDagar <= inst.paminDagar && kvarDagar >= 1)
          kandidater.push({ typ: 'pamin', nyckel: el.email + '|pamin|' + mi.namn + '|' + mi.nastaDatum, mal: mi, kvarDagar: kvarDagar });
      }
    }

    // Elevmejlen: det viktigaste först, och högst ett per vecka.
    kandidater = kandidater.filter(function (k) { return !finns[k.nyckel]; });
    kandidater.sort(function (a, b) { return UF_TYP[b.typ].prio - UF_TYP[a.typ].prio; });
    if (kandidater.length) {
      var k0 = kandidater[0];
      var spärr = k0.typ === 'pamin' ? 2 : 6;
      var senast = senasteElevmejl[el.email];
      var paminIdag = (harTyp[el.email + '|pamin'] || []).some(function (r) { return r.skapad === idag; });
      if ((!senast || ufDagarMellan_(senast, idag) >= spärr) && !paminIdag) {
        nya.push(ufBygg_(k0, el, indata, inst, befintliga, nu));
        if (k0.typ === 'grattis' || k0.typ === 'redo') sett[k0.nyckel] = 1;
      }
    }
    // Grattis/redo som inte fick plats ska inte komma som gammal nyhet nästa vecka.
    for (var g = 1; g < kandidater.length; g++)
      if (kandidater[g].typ === 'grattis' || kandidater[g].typ === 'redo') sett[kandidater[g].nyckel] = 1;

    for (var o = 0; o < ovriga.length; o++) if (!finns[ovriga[o].nyckel]) nya.push(ufBygg_(ovriga[o], el, indata, inst, befintliga, nu));
  }
  return nya;
}

/** Måndagar: en rad per mentor med läget för alla hens elever i kursen. */
function ufMentorVecka_(elever, befintliga, indata, inst, nu) {
  if (Utilities.formatDate(nu, UF_ZON, 'u') !== '1') return [];
  var vecka = ufVecka_(nu);
  var finns = {};
  for (var i = 0; i < befintliga.length; i++) finns[befintliga[i].nyckel] = true;
  var grupper = {};
  for (var e = 0; e < elever.length; e++) {
    var el = elever[e];
    if (!el.mentor || el.allaKlara) continue;
    var ep = el.mentor.epost.toLowerCase();
    (grupper[ep] = grupper[ep] || { mentor: el.mentor, elever: [] }).elever.push(el);
  }
  var ut = [];
  for (var ep2 in grupper) {
    var nyckel = ep2 + '|mvecka|' + vecka;
    if (finns[nyckel]) continue;
    var g = grupper[ep2];
    var rader = g.elever.map(function (el) { return '• ' + ufStatusrad_(el, indata, nu); });
    var text = ufHej_(g.mentor.namn) + '\n\n' +
      'Så här ligger dina elever till i ' + indata.kursText + ' (vecka ' + vecka.split('-')[1] + '):\n\n' +
      rader.join('\n') + '\n\n' +
      'Den som inte varit aktiv på länge behöver oftast bara en fråga: "När blir ditt nästa mattepass?" ' +
      'Allt ligger på webben och eleven fortsätter där hen slutade.\n\n' +
      'Tack!\n' + inst.avsandare;
    ut.push({ elev: '(' + g.elever.length + ' elever)', typ: 'mvecka', till: g.mentor.epost,
      amne: 'Dina elever i ' + indata.kurs + ', vecka ' + vecka.split('-')[1], text: text, nyckel: nyckel });
  }
  return ut;
}

// ═════════════════════ MEJLTEXTERNA ═════════════════════

/** En rad = ett mejl. Texten skrivs en gång och kan sedan ändras av läraren i arket. */
function ufBygg_(k, el, indata, inst, befintliga, nu) {
  var t = ufText_(k, el, indata, inst, befintliga, nu);
  var till = UF_TYP[k.typ].till === 'elev' ? el.email
    : UF_TYP[k.typ].till === 'mentor' ? (el.mentor ? el.mentor.epost : '')
    : inst.eht;
  return { elev: el.email, typ: k.typ, till: till, amne: t.amne, text: t.text, nyckel: k.nyckel };
}

function ufText_(k, el, indata, inst, befintliga, nu) {
  var hej = 'Hej ' + el.fornamn + '!\n\n';
  var slut = '\n\nHälsningar\n' + inst.avsandare;
  var stod = 'på stödtiden' + (inst.stodtid ? ' (' + inst.stodtid + ')' : '');
  var kvitto = 'Hela din status ser du i ditt kvitto: ' + indata.kvittoUrl;
  var nastaRad = el.nasta ? 'Nästa steg är ' + el.nasta.titel + ':\n' + el.nasta.url + '\n' +
    'Ett pass tar ungefär 30–45 minuter. Börja med kom-igång-frågorna högst upp och avsluta med checkpointen längst ner.' : '';
  var anmal = indata.anmalanUrl ? 'Anmäl dig här: ' + indata.anmalanUrl : '';
  var k_ = indata.kurs;
  var mi = k.mal;

  switch (k.typ) {
    case 'start': {
      var mal0 = ufNarmasteMal_(el);
      var forsta = mal0 && mal0.kvar.length ? mal0.kvar[0] : indata.delmoment[0];
      var datumRad = ufProvdatumRad_(el, indata);
      return { amne: k_ + ' – så kommer du igång',
        text: hej + 'Du är anmäld till ' + indata.kursText + '. Allt finns på webben och du jobbar i din egen takt.\n\n' +
          'Börja här:\n' + forsta.url + '\n' +
          'Ett pass tar ungefär 30–45 minuter. Gör checkpointen längst ner på sidan inloggad med ditt skolkonto (@ga.dbgy.se), ' +
          'annars syns inte ditt resultat.\n\n' + (datumRad ? datumRad + '\n\n' : '') +
          'Vilken dag gör du ditt första pass? Svara med dagen, så vet jag att du är igång. ' +
          'Fastnar du kan du komma ' + stod + '.' + slut };
    }
    case 'inaktiv': {
      var redoMal = el.mal.filter(function (m) { return m.redo; });
      var mitt = redoMal.length
        ? 'Du har klarat alla checkpoints inför ' + ufLista_(redoMal.map(function (m) { return m.namn; })) +
          ' och kan skriva provet. ' + ufProvRad_(redoMal[0], indata) + (anmal ? '\n' + anmal : '')
        : nastaRad;
      return { amne: k_ + ' – vi plockar upp där du slutade',
        text: hej + 'Det var ett tag sedan du jobbade i ' + indata.kursText + ', senast ' + ufDatumText_(el.senastMs) + '. ' +
          'Allt du har gjort ligger kvar: du har klarat ' + el.klarade + ' av ' + el.totalt + ' checkpoints.\n\n' +
          mitt + '\n\n' +
          'Vilken dag gör du nästa pass? Svara med dagen. Strular något (inloggning, var du ska börja) så skriv det, ' +
          'så hjälper jag dig. Du kan också komma ' + stod + '.\n\n' + kvitto + slut };
    }
    case 'plan': {
      var datumText = ufProvdagText_(mi.nastaDatum);
      var lista = mi.kvar.map(function (d) { return '• ' + d.titel + ': ' + d.url; }).join('\n');
      var passDagar = Math.max(1, k.kvarDagar - 2);
      var takt = mi.kvar.length <= passDagar ? 'ungefär ett delmoment om dagen'
        : 'ungefär ' + Math.ceil(mi.kvar.length / passDagar) + ' delmoment om dagen';
      var reserv = ufDatumEfter_(mi.datum, mi.nastaDatum);
      var kropp = mi.kvar.length === 0
        ? 'Du har redan klarat alla checkpoints inför ' + mi.namn + '. Bra jobbat! Använd tiden till att skriva ' +
          'generalrepetitionen och övningsproven som ett riktigt prov:\n' + mi.repUrl
        : 'Du har klarat ' + mi.klarade + ' av ' + mi.av + ' delmoment inför ' + mi.namn + '. De här är kvar:\n' + lista + '\n\n' +
          'Det blir ' + takt + '. Spara de två sista dagarna till generalrepetitionen och ett övningsprov:\n' + mi.repUrl +
          (reserv ? '\n\nHinner du inte till ' + ufKortDatum_(mi.nastaDatum) + ' finns nästa tillfälle ' + ufKortDatum_(reserv) +
            '. Allt du gör nu ligger kvar.' : '');
      return { amne: mi.namn + ' i ' + k_ + ' om ' + k.kvarDagar + ' dagar – din plan',
        text: hej + mi.namn + ' i ' + indata.kursText + ' skrivs ' + datumText + '. Det är ' + k.kvarDagar + ' dagar kvar.\n\n' +
          kropp + '\n\n' + (anmal ? anmal + '\n' : '') + 'Tid och sal står i Classroom.\n\n' +
          'Vilken dag gör du ditt första pass? Svara med dagen.' + slut };
    }
    case 'pamin': {
      var dag = ufProvdagText_(mi.nastaDatum);
      var lage = mi.redo
        ? 'Du har klarat alla checkpoints inför provet. Skriv generalrepetitionen eller ett övningsprov på tid innan, ' +
          'så vet du var du står:\n' + mi.repUrl
        : 'Du har klarat ' + mi.klarade + ' av ' + mi.av + ' delmoment inför ' + mi.namn + '. Hinner du inte allt: ' +
          'ta de som är kvar i ordning och skriv provet ändå, för varje poäng räknas. Kvar: ' +
          ufLista_(mi.kvar.map(function (d) { return d.titel; }));
      return { amne: 'Påminnelse: ' + mi.namn + ' i ' + k_ + ' skrivs ' + dag,
        text: hej + mi.namn + ' i ' + indata.kursText + ' skrivs ' + dag + '. Tid och sal står i Classroom.\n\n' +
          lage + '\n\n' + (anmal ? anmal + '\n\n' : '') + 'Kan du inte komma? Svara på mejlet, så hittar vi nästa tillfälle.' + slut };
    }
    case 'redo': {
      return { amne: 'Du är redo för ' + mi.namn + ' i ' + k_,
        text: hej + 'Du har klarat alla checkpoints inför ' + mi.namn + '. Snyggt jobbat!\n\n' +
          ufProvRad_(mi, indata) + '\n' + (anmal ? anmal + '\n' : '') +
          (mi.repUrl ? '\nInnan provet: skriv generalrepetitionen på tid, utan att titta i lösningarna:\n' + mi.repUrl + '\n' : '') +
          (indata.modell === 'mastery' ? '\nVill du hellre att jag bokar en plats åt dig? Svara bara "ja".' : '') + slut };
    }
    case 'grattis': {
      var ovrigt = el.mal.filter(function (m) { return !m.godkand && m.namn !== mi.namn; });
      var fortsatt = !ovrigt.length
        ? 'Därmed har du klarat hela kursen. Din lärare rapporterar betyget.'
        : 'Nästa är ' + ovrigt[0].namn + (ovrigt[0].nastaDatum ? ', som skrivs ' + ufProvdagText_(ovrigt[0].nastaDatum) : '') +
          '. Du har klarat ' + ovrigt[0].klarade + ' av ' + ovrigt[0].av + ' delmoment inför den.' +
          (ovrigt[0].kvar.length ? ' Fortsätt här:\n' + ovrigt[0].kvar[0].url : '');
      return { amne: 'Grattis – du har klarat ' + mi.namn + ' i ' + k_ + '!',
        text: hej + 'Du har klarat ' + mi.namn + ' i ' + indata.kursText + '. Grattis, det är du som har gjort jobbet!\n\n' +
          fortsatt + slut };
    }
    case 'mentor': {
      var mentorNamn = el.mentor ? el.mentor.namn : '';
      var vad = k.orsak === 'start'
        ? el.namn + ' står på listan för ' + indata.kursText + ' men har inte börjat, trots ett mejl från mig ' +
          'med en direktlänk för ' + ufDagarSedanStart_(befintliga, el.email, nu) + ' dagar sedan.'
        : el.namn + ' läser ' + indata.kursText + ' men har inte jobbat i kursen sedan ' + ufDatumText_(el.senastMs) +
          ' (' + el.dagar + ' dagar). Hen har klarat ' + el.klarade + ' av ' + el.totalt + ' checkpoints. ' +
          (ufHistorik_(befintliga, el.email).length ? 'Hen har fått ett mejl från mig med ett konkret nästa steg.'
            : 'Hen får samtidigt ett mejl från mig med ett konkret nästa steg.');
      return { amne: el.namn + ' i ' + k_ + ' – kan du ta ett snack?',
        text: ufHej_(mentorNamn) + '\n\n' + vad + '\n\n' +
          'Kan du ta upp det vid nästa mentorssamtal? Två frågor räcker: "Vad har hindrat dig?" och ' +
          '"Vilken dag blir ditt nästa mattepass?" Hjälp gärna eleven att bestämma en dag och en tid.\n\n' +
          ufProvdatumRadMentor_(el, indata) +
          'Kursen ligger på webben och eleven fortsätter där hen slutade. Hör av dig om du vet något jag borde veta.\n\n' +
          'Tack!\n' + inst.avsandare };
    }
    case 'eht': {
      var hist = ufHistorik_(befintliga, el.email);
      var lage2 = k.orsak === 'start'
        ? el.namn + ' står på listan för ' + indata.kursText + ' men har inte påbörjat kursen.'
        : el.namn + ' läser ' + indata.kursText + ' och har inte varit aktiv i kursen sedan ' + ufDatumText_(el.senastMs) +
          ' (' + el.dagar + ' dagar). Hen har klarat ' + el.klarade + ' av ' + el.totalt + ' checkpoints.';
      return { amne: 'Till EHT: ' + el.namn + ', ' + k_,
        text: inst.ehtHalsning + '!\n\n' + lage2 + '\n\n' +
          'Det här har gjorts hittills:\n' + (hist.length ? hist.join('\n') : '• Inga kontakter loggade i systemet.') + '\n\n' +
          'Jag lyfter eleven enligt skolans rutin, eftersom det finns risk att hen inte når godkänt i kursen. ' +
          'Kan vi ta upp hen på nästa EHT, eller vet ni något som gör att jag ska avvakta?\n\n' +
          'Hälsningar\n' + inst.avsandare };
    }
  }
  return { amne: k_, text: '' };
}

function ufHej_(namn) { return 'Hej' + (namn ? ' ' + ('' + namn).split(' ')[0] : '') + '!'; }

function ufNarmasteMal_(el) {
  var bast = null;
  for (var i = 0; i < el.mal.length; i++) {
    var m = el.mal[i];
    if (m.godkand) continue;
    if (!bast) { bast = m; continue; }
    if (m.nastaDatum && (!bast.nastaDatum || m.nastaDatum < bast.nastaDatum)) bast = m;
  }
  return bast;
}

/** Ma2: "Nästa provtillfällen: Del 1 ons 17 feb, Del 2 ons 16 dec." Ma1: provtiden ur tenta-av-info. */
function ufProvdatumRad_(el, indata) {
  if (indata.modell === 'mastery') return indata.provInfo || '';
  var delar = el.mal.filter(function (m) { return !m.godkand && m.nastaDatum; })
    .sort(function (a, b) { return a.nastaDatum < b.nastaDatum ? -1 : 1; })
    .map(function (m) { return m.namn + ' ' + ufProvdagText_(m.nastaDatum); });
  return delar.length ? 'Nästa provtillfällen: ' + ufLista_(delar) + '.' : '';
}

function ufProvdatumRadMentor_(el, indata) {
  var r = ufProvdatumRad_(el, indata);
  return r ? r + '\n\n' : '';
}

function ufProvRad_(mi, indata) {
  if (indata.modell === 'mastery') return indata.provInfo || 'Provtiderna står i Classroom.';
  return mi.nastaDatum ? 'Provet skrivs ' + ufProvdagText_(mi.nastaDatum) + '. Tid och sal står i Classroom.'
    : 'Tid för provet står i Classroom.';
}

/** Elevens tidigare utskick, som punkter, till EHT-mejlet. Bara det som faktiskt skickats. */
function ufHistorik_(befintliga, email) {
  var ut = [];
  for (var i = 0; i < befintliga.length; i++) {
    var b = befintliga[i];
    if (b.elev !== email || !(b.skickat instanceof Date)) continue;
    var t = ufTypAv_(b.nyckel);
    var vem = UF_TYP[t] ? (UF_TYP[t].till === 'mentor' ? 'Mentorn kontaktad' : UF_TYP[t].till === 'eht' ? 'EHT kontaktat' : 'Mejl till eleven (' + UF_TYP[t].namn.toLowerCase() + ')') : b.typ;
    ut.push('• ' + vem + ' ' + ufDatumText_(b.skickat.getTime()));
  }
  return ut;
}

function ufDagarSedanStart_(befintliga, email, nu) {
  for (var i = 0; i < befintliga.length; i++)
    if (befintliga[i].elev === email && ufTypAv_(befintliga[i].nyckel) === 'start')
      return ufDagarMellan_(befintliga[i].skapad, ufIdag_(nu));
  return 0;
}

/** En rad i veckobrev och veckoläge. */
function ufStatusrad_(el, indata, nu) {
  if (!el.senastMs) return el.namn + ': har inte börjat.';
  var delar = [el.namn + ': ' + el.klarade + ' av ' + el.totalt + ' checkpoints',
    'senast aktiv ' + ufDatumText_(el.senastMs) + ' (' + el.dagar + ' d)'];
  var godk = el.mal.filter(function (m) { return m.godkand; }).map(function (m) { return m.namn; });
  var redo = el.mal.filter(function (m) { return m.redo; }).map(function (m) { return m.namn; });
  if (godk.length) delar.push('klarat ' + ufLista_(godk));
  if (redo.length) delar.push('redo för ' + ufLista_(redo));
  return delar.join(', ') + '.';
}

// ═════════════════════ SKRIVA, FYLLA I, SKICKA ═════════════════════

function ufSkrivRader_(sh, nya, inst, forsta, nu) {
  // Viktigast överst: EHT, mentor, sedan elevmejlen.
  var vikt = { eht: 0, mentor: 1, mvecka: 2 };
  nya.sort(function (a, b) { return (vikt[a.typ] != null ? vikt[a.typ] : 3) - (vikt[b.typ] != null ? vikt[b.typ] : 3); });
  sh.insertRowsAfter(1, nya.length);
  var idag = ufIdag_(nu || new Date());
  var vals = [], lankar = [];
  for (var i = 0; i < nya.length; i++) {
    var n = nya[i];
    var till = n.till || ufSaknas_(n.typ);
    vals.push([idag, n.elev, UF_TYP[n.typ].namn, till, n.amne]);
    lankar.push([ufLank_(n.till ? 'Öppna' : '—', n.till ? ufGmail_(n.till, n.amne, n.text, inst) : null)]);
  }
  sh.getRange(2, 1, nya.length, 5).setValues(vals).setFontWeight('normal');
  sh.getRange(2, UF_KOL.lank, nya.length, 1).setRichTextValues(lankar);
  sh.getRange(2, UF_KOL.skicka, nya.length, 1).insertCheckboxes();
  var auto = [], ovr = [];
  for (var j = 0; j < nya.length; j++) {
    // Auto bockar bara elevmejl, och aldrig vid allra första körningen.
    auto.push([inst.lage === 'auto' && !forsta && UF_TYP[nya[j].typ].till === 'elev']);
    ovr.push([nya[j].text, nya[j].nyckel]);
  }
  sh.getRange(2, UF_KOL.skicka, nya.length, 1).setValues(auto);
  sh.getRange(2, UF_KOL.text, nya.length, 2).setValues(ovr);
}

function ufSaknas_(typ) {
  return UF_TYP[typ].till === 'mentor' ? '⚠️ Mentor saknas (fliken Mentorer)'
    : UF_TYP[typ].till === 'eht' ? '⚠️ EHT-adress saknas (Inställningar)' : '⚠️ Adress saknas';
}

/** Rader som väntade på en mentor/EHT-adress får den när den finns, och texten byggs om
 *  med rätt hälsning. Och Gmail-länken på osända rader byggs om ur Text-kolumnen,
 *  så att lärarens ändringar följer med även i läge Länkar. */
function ufFyllIEfterhand_(sh, rader, elever, indata, inst) {
  if (!rader.length) return;
  var perEmail = {};
  for (var e = 0; e < elever.length; e++) perEmail[elever[e].email] = elever[e];
  // Länkkolumnen läses och skrivs i ETT anrop var. Cell för cell blir det hundratals
  // Sheets-anrop i timmen när fliken växer, och körningen delar 6-minutersgränsen med
  // läsningen av alla checkpointformulär. rader[i] ligger på rad i + 2 (ufLasRader_).
  var lankar = sh.getRange(2, UF_KOL.lank, rader.length, 1).getRichTextValues();
  var andrad = false;
  for (var i = 0; i < rader.length; i++) {
    var r = rader[i];
    if (!lankar[i][0]) lankar[i][0] = ufLank_('—', null);
    if (r.skickat !== '' && r.skickat != null) continue;
    var t = ufTypAv_(r.nyckel);
    if (!UF_TYP[t]) continue;
    var till = r.till, text = r.text;
    if (till.indexOf('@') < 0) {
      var el = perEmail[r.elev];
      var ny = UF_TYP[t].till === 'eht' ? inst.eht : (UF_TYP[t].till === 'mentor' && el && el.mentor ? el.mentor.epost : '');
      if (!ny) continue;
      till = ny;
      if (UF_TYP[t].till === 'mentor' && el) text = text.replace(/^Hej!/, ufHej_(el.mentor.namn));
      if (UF_TYP[t].till === 'eht') text = text.replace(/^Hej!/, inst.ehtHalsning + '!');
      sh.getRange(r.rad, UF_KOL.till).setValue(till);
      if (text !== r.text) sh.getRange(r.rad, UF_KOL.text).setValue(text);
      r.till = till; r.text = text;
    }
    if (till.indexOf('@') < 0) continue;
    lankar[i][0] = ufLank_('Öppna', ufGmail_(till, r.amne, text, inst));
    andrad = true;
  }
  if (andrad) sh.getRange(2, UF_KOL.lank, rader.length, 1).setRichTextValues(lankar);
}

/** Skickar bockade rader. Returnerar antal skickade. */
function ufSkicka_(sh, rader, inst, nu) {
  var antal = 0;
  var fonster = ufIFonster_(nu);
  var kvot = 100;
  try { kvot = MailApp.getRemainingDailyQuota(); } catch (e) {}
  for (var i = 0; i < rader.length; i++) {
    var r = rader[i];
    if (!r.skicka || (r.skickat !== '' && r.skickat != null)) continue;
    if (inst.lage === 'lankar') { sh.getRange(r.rad, UF_KOL.skickat).setValue(nu); continue; }
    if (!fonster) continue;
    if (r.till.indexOf('@') < 0) { sh.getRange(r.rad, UF_KOL.anteckning).setValue('Väntar: ' + r.till); continue; }
    if (kvot - antal <= 5) { sh.getRange(r.rad, UF_KOL.anteckning).setValue('Väntar: dagens mejlkvot slut'); continue; }
    try {
      var opt = { to: r.till, subject: r.amne, body: r.text, name: inst.avsandare };
      if (inst.kopia) opt.cc = inst.kopia;
      MailApp.sendEmail(opt);
      sh.getRange(r.rad, UF_KOL.skickat).setValue(new Date(nu.getTime()));
      antal++;
    } catch (e) {
      // Ett fel skrivs ut och raden lämnas oskickad — ta bort bocken och sätt den igen för att försöka på nytt.
      sh.getRange(r.rad, UF_KOL.skickat).setValue('FEL: ' + ('' + e).slice(0, 120));
    }
  }
  return antal;
}

/** "Aktiv igen" = eleven har lämnat in en checkpoint EFTER att mejlet skickades. */
function ufAktivIgen_(sh, rader, elever) {
  var senast = {};
  for (var e = 0; e < elever.length; e++) senast[elever[e].email] = elever[e].senastMs;
  for (var i = 0; i < rader.length; i++) {
    var r = rader[i];
    if (!(r.skickat instanceof Date) || (r.aktiv !== '' && r.aktiv != null)) continue;
    var s = senast[r.elev];
    if (s && s > r.skickat.getTime()) {
      var dgr = Math.max(0, Math.round((s - r.skickat.getTime()) / UF_DAG));
      sh.getRange(r.rad, UF_KOL.aktiv).setValue(Utilities.formatDate(new Date(s), UF_ZON, 'yyyy-MM-dd') + ' (+' + dgr + ' d)');
    }
  }
}

/** Måndag morgon (efter 07): ett mejl till lärarna med läget och vad som väntar i Utskick. */
function ufVeckolage_(ss, elever, rader, indata, inst, nu, props) {
  if (!inst.veckolage) return false;
  if (Utilities.formatDate(nu, UF_ZON, 'u') !== '1' || Number(Utilities.formatDate(nu, UF_ZON, 'H')) < 7) return false;
  var nyckel = 'uf_veckolage_' + ufVecka_(nu);
  if (props.getProperty(nyckel)) return false;

  var aktiva = elever.filter(function (e) { return e.senastMs && e.dagar <= 7; });
  var tysta = elever.filter(function (e) { return e.senastMs && e.dagar > inst.trappa[0] && !e.allaKlara; });
  var ejBorjat = elever.filter(function (e) { return !e.senastMs; });
  var klara = elever.filter(function (e) { return e.allaKlara; });
  var vantar = rader.filter(function (r) { return !r.skicka && (r.skickat === '' || r.skickat == null); });
  var vantMentor = vantar.filter(function (r) { var t = UF_TYP[ufTypAv_(r.nyckel)]; return t && t.till !== 'elev'; });

  var malRader = indata.mal.map(function (m, i) {
    var redo = elever.filter(function (e) { return e.mal[i] && e.mal[i].redo; }).length;
    var godk = elever.filter(function (e) { return e.mal[i] && e.mal[i].godkand; }).length;
    var nd = ufNastaDatum_(m.datum || [], nu);
    return '• ' + m.namn + ': ' + godk + ' klarat, ' + redo + ' redo' + (nd ? ', nästa prov ' + ufProvdagText_(nd) +
      ' (om ' + ufDagarMellan_(ufIdag_(nu), nd) + ' dagar)' : '');
  });
  var tystLista = tysta.sort(function (a, b) { return b.dagar - a.dagar; })
    .map(function (e) { return '• ' + ufStatusrad_(e, indata, nu); });

  var text = 'Veckoläget i ' + indata.kursText + ', vecka ' + ufVecka_(nu).split('-')[1] + '.\n\n' +
    'Elever: ' + elever.length + ' (' + klara.length + ' klara med kursen)\n' +
    'Aktiva senaste veckan: ' + aktiva.length + '\n' +
    'Tysta mer än ' + inst.trappa[0] + ' dagar: ' + tysta.length + '\n' +
    'Har inte börjat: ' + ejBorjat.length + (elever.some(function (e) { return e.paKlasslista; }) ? '' :
      ' (Klasslistan är tom, så de som aldrig börjat syns inte alls)') + '\n\n' +
    malRader.join('\n') + '\n\n' +
    (vantar.length ? 'Väntar på dig i fliken Utskick: ' + vantar.length + ' mejl, varav ' + vantMentor.length +
      ' till mentor eller EHT.\n' + ss.getUrl() + '\n\n' : 'Inga mejl väntar i Utskick.\n\n') +
    (tystLista.length ? 'Tysta just nu:\n' + tystLista.join('\n') + '\n\n' : '') +
    'Det här mejlet skickas automatiskt varje måndag. Stäng av det i fliken Inställningar.';
  try {
    MailApp.sendEmail({ to: inst.veckolage, subject: 'Veckoläget ' + indata.kurs + ', vecka ' + ufVecka_(nu).split('-')[1],
      body: text, name: inst.avsandare });
    props.setProperty(nyckel, ufTid_(nu));
    return true;
  } catch (e) { Logger.log('Veckoläget kunde inte skickas: ' + e); return false; }
}

// ═════════════════════ SMÅ HJÄLPARE ═════════════════════

/** Gmails skrivfönster med allt ifyllt, i avsändarens konto. Inget skickas av länken. */
function ufGmail_(till, amne, text, inst) {
  var avs = '';
  try { avs = Session.getEffectiveUser().getEmail() || ''; } catch (e) {}
  // Gmail-länkar över ~8 000 tecken öppnas inte; korta texten hellre än att länken dör.
  var kropp = text.length > 5500 ? text.slice(0, 5500) + '\n[… läs resten i arkets Text-kolumn]' : text;
  return 'https://mail.google.com/mail/?' + (avs ? 'authuser=' + encodeURIComponent(avs) + '&' : '') +
    'view=cm&fs=1&to=' + encodeURIComponent(till) +
    (inst.kopia ? '&cc=' + encodeURIComponent(inst.kopia) : '') +
    '&su=' + encodeURIComponent(amne) + '&body=' + encodeURIComponent(kropp);
}

function ufLank_(text, url) {
  var b = SpreadsheetApp.newRichTextValue().setText(text);
  if (url) b = b.setLinkUrl(url);
  return b.build();
}

/** Måndag–fredag 07:00–17:59 svensk tid. */
function ufIFonster_(nu) {
  var dag = Number(Utilities.formatDate(nu, UF_ZON, 'u'));
  var tim = Number(Utilities.formatDate(nu, UF_ZON, 'H'));
  return dag >= 1 && dag <= 5 && tim >= 7 && tim < 18;
}

function ufIdag_(nu) { return Utilities.formatDate(nu, UF_ZON, 'yyyy-MM-dd'); }
function ufTid_(nu) { return Utilities.formatDate(nu, UF_ZON, 'yyyy-MM-dd HH:mm'); }

/** Hela dagar från ISO-datum a till b (b − a). */
function ufDagarMellan_(a, b) {
  var p = function (s) { var x = ('' + s).split('-').map(Number); return Date.UTC(x[0], x[1] - 1, x[2]); };
  return Math.round((p(b) - p(a)) / UF_DAG);
}

/** ISO-vecka som "2026-49". */
function ufVecka_(nu) {
  var x = ufIdag_(nu).split('-').map(Number);
  var t = new Date(Date.UTC(x[0], x[1] - 1, x[2]));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  var ar = t.getUTCFullYear();
  var v = Math.ceil(((t.getTime() - Date.UTC(ar, 0, 1)) / UF_DAG + 1) / 7);
  return ar + '-' + (v < 10 ? '0' + v : v);
}

var UF_MAN = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti',
  'september', 'oktober', 'november', 'december'];
var UF_VD = ['söndag', 'måndag', 'tisdag', 'onsdag', 'torsdag', 'fredag', 'lördag'];

function ufDatumText_(ms) {
  var d = new Date(ms);
  return Number(Utilities.formatDate(d, UF_ZON, 'd')) + ' ' + UF_MAN[Number(Utilities.formatDate(d, UF_ZON, 'M')) - 1];
}

/** "2026-12-16" → "onsdag 16 december" */
function ufProvdagText_(iso) {
  var x = ('' + iso).split('-').map(Number);
  return UF_VD[new Date(Date.UTC(x[0], x[1] - 1, x[2])).getUTCDay()] + ' ' + x[2] + ' ' + UF_MAN[x[1] - 1];
}
/** "2026-12-16" → "16 december" */
function ufKortDatum_(iso) { var x = ('' + iso).split('-').map(Number); return x[2] + ' ' + UF_MAN[x[1] - 1]; }

function ufDatumEfter_(lista, iso) {
  for (var i = 0; i < lista.length; i++) if (lista[i] > iso) return lista[i];
  return '';
}

function ufLista_(a) {
  return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' och ' + a[a.length - 1];
}

/** Grattis/redo-lägen som redan fanns när motorn startades (se grundreglerna). */
function ufSett_(props) {
  try { return JSON.parse(props.getProperty('uf_sett') || '{}'); } catch (e) { return {}; }
}
function ufSparaSett_(props, sett) {
  try { props.setProperty('uf_sett', JSON.stringify(sett)); } catch (e) { Logger.log('uf_sett kunde inte sparas: ' + e); }
}

// ═════════════════════ FÖR LÄRAREN I EDITORN ═════════════════════

var UF_TORRKOR = false;  // sätts bara av ufTorrkor() — gäller en körning
var UF_PLAN_NU = false;  // sätts bara av ufSkapaPlanNu()

/** KÖR FÖR HAND första gången: räknar fram allt och skriver ut i körloggen vilka mejl
 *  som skulle skapas just nu, med full text. Utskick-fliken rörs inte och inget skickas.
 *  (De vanliga flikarna — Lärarvy, Uppföljning m.fl. — byggs om som varje timme.) */
function ufTorrkor() { UF_TORRKOR = true; byggSammanstallning(); }

/** Skapar plan-raderna inför NÄRMASTE prov nu, även om det är mer än 14 dagar kvar.
 *  En rad per elev som inte klarat den deltentan. Inget bockas i — läs och bocka själv. */
function ufSkapaPlanNu() { UF_PLAN_NU = true; byggSammanstallning(); }

function ufPlanNu_(elever, befintliga, indata, inst, nu) {
  var finns = {};
  for (var i = 0; i < befintliga.length; i++) finns[befintliga[i].nyckel] = true;
  var nya = [];
  for (var e = 0; e < elever.length; e++) {
    var el = elever[e];
    if (el.allaKlara) continue;
    var mi = ufNarmasteMal_(el);
    if (!mi || !mi.nastaDatum) continue;
    var kvarDagar = ufDagarMellan_(ufIdag_(nu), mi.nastaDatum);
    if (kvarDagar <= inst.paminDagar) continue;
    var k = { typ: 'plan', nyckel: el.email + '|plan|' + mi.namn + '|' + mi.nastaDatum, mal: mi, kvarDagar: kvarDagar };
    if (!finns[k.nyckel]) nya.push(ufBygg_(k, el, indata, inst, befintliga, nu));
  }
  return nya;
}

function ufLoggaTorrt_(elever, nya, inst, forsta) {
  Logger.log('TORRKÖRNING — inget skrivs och inget skickas.\n' + elever.length + ' elever · ' + nya.length +
    ' nya rader skulle skapas · läge ' + inst.lage + (forsta ? ' · FÖRSTA körningen (inget auto, gamla redo/grattis hoppas över)' : ''));
  for (var i = 0; i < nya.length; i++)
    Logger.log('──── ' + UF_TYP[nya[i].typ].namn + ' → ' + (nya[i].till || '(adress saknas)') +
      '\nÄmne: ' + nya[i].amne + '\n\n' + nya[i].text + '\n');
}
