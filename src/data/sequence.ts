/**
 * Lektionssekvens per kurs — den kronologiska följden Simon ger lektionerna i.
 *
 * Detta är källan till två saker:
 *   1. **Spaced retrieval**: när en lektion ges, plockas retrieval från sekvensens N-1, N-3, N-7 positioner bakåt.
 *      Inga datum krävs. Om en vecka missas — man tar bara nästa lektion i ordningen.
 *   2. **Moment-progress och prev/next**: även om frontmatter har `prev`/`next` använder vi sekvensen som källa.
 *
 * **Statiskt, robust, kronologiskt.** Ändras bara när Simon ändrar upplägget.
 *
 * Strukturen följer Classroom-uppdelningen 1:1 — varje punkt i Simons kursplan = en lektionssida.
 *
 * OBS: sluggar här ska matcha lektionernas explicita `slug:`-frontmatter exakt
 * (punkter i filnamn är bindestreck i slugs: "1.2a-..." → "1-2a-...").
 */

export const sequences: Record<string, string[]> = {
  // ───────── Ma1b SaBep ─────────
  'ma1b': [
    // 1. Algebra
    'ma1b/1-algebra/1-1-forenkling-och-parentesmultiplikation',
    'ma1b/1-algebra/1-2a-linjara-ekvationer-tekniker',
    'ma1b/1-algebra/1-2b-linjara-ekvationer-tillampning',
    'ma1b/1-algebra/1-3-ekvationer-med-namnare',
    'ma1b/1-algebra/1-4-potenslagar',
    'ma1b/1-algebra/1-5-dugga-algebra-ekvationer',
    'ma1b/1-algebra/1-6-potensekvationer',
    'ma1b/1-algebra/1-7-prov-algebra',

    // 2. Ekonomi
    'ma1b/2-ekonomi/2-1-forandringsfaktor',
    'ma1b/2-ekonomi/2-2-upprepad-forandring',
    'ma1b/2-ekonomi/2-3-dugga-ekonomi',
    'ma1b/2-ekonomi/2-4-lan-ranta-amortering',
    'ma1b/2-ekonomi/2-5-prov-ekonomi',
    'ma1b/2-ekonomi/2-6-laneberakningar-kalkylark',

    // 3. Funktioner och samband
    'ma1b/3-funktioner/3-1-koordinatsystem',
    'ma1b/3-funktioner/3-2-funktioner-vardetabeller-grafer',
    'ma1b/3-funktioner/3-3-funktionsbegreppet-fx',
    'ma1b/3-funktioner/3-4-linjara-funktioner-grafiskt',
    'ma1b/3-funktioner/3-5-linjara-funktioner-algebraiskt',
    'ma1b/3-funktioner/3-6-dugga-linjara-funktioner',
    'ma1b/3-funktioner/3-7-exponentialfunktioner',
    'ma1b/3-funktioner/3-8-potensfunktioner',
    'ma1b/3-funktioner/3-9-jamfora-modeller',
    'ma1b/3-funktioner/3-10-dugga2-funktioner',
    'ma1b/3-funktioner/3-11-problemlosning-funktioner',
    'ma1b/3-funktioner/3-12-definitionsmangd-vardemangd',
    'ma1b/3-funktioner/3-13-prov-funktioner',

    // 4. Fördjupning
    'ma1b/4-fordjupning/4-1-noll-produktmetoden',
    'ma1b/4-fordjupning/4-2-ekvationer-fordjupning',
    'ma1b/4-fordjupning/4-3-formler',
    'ma1b/4-fordjupning/4-4-tolka-funktionsbegreppet',
    'ma1b/4-fordjupning/4-5-faktorisering-fordjupning',
    'ma1b/4-fordjupning/4-6-forenkling-fordjupning',
    'ma1b/4-fordjupning/4-7-problemlosning-algebra-fordjupning',
    'ma1b/4-fordjupning/4-8-ekvationer-fordjupning-2',
    'ma1b/4-fordjupning/4-9-definitionsmangd-vardemangd-fordjupning',
    'ma1b/4-fordjupning/4-10-linjara-funktioner-fordjupning',
    'ma1b/4-fordjupning/4-11-exponentialfunktioner-fordjupning',
    'ma1b/4-fordjupning/4-12-ekvationer-med-geogebra',

    // 5. Kursprov
    'ma1b/5-kursprov/5-1-kursprov',
  ],

  // ───────── Ma1a BF (NP-viktad: Aritmetik → Algebra → Ekonomi → Funktioner → Talmönster → Sannolikhet → Statistik → Geometri) ─────────
  'ma1a': [
    // 1. Aritmetik och tal
    'ma1a/1-aritmetik/1-1-tal-och-prioritering',
    'ma1a/1-aritmetik/1-2-brakrakning',
    'ma1a/1-aritmetik/1-3-enhetsomvandling-och-overslag',
    'ma1a/1-aritmetik/1-4-medelvarde-och-hastighet',
    'ma1a/1-aritmetik/1-5-dugga-aritmetik',

    // 2. Algebra och ekvationer (störst på NP, 27 %)
    'ma1a/2-algebra/2-1-forenkling-och-parenteser',
    'ma1a/2-algebra/2-2-faktorisering',
    'ma1a/2-algebra/2-3-grundlaggande-ekvationer',
    'ma1a/2-algebra/2-4-ekvationer-x-i-bada-led-och-parenteser',
    'ma1a/2-algebra/2-5-ekvationer-med-namnare',
    'ma1a/2-algebra/2-6-formler-och-formelhantering',
    'ma1a/2-algebra/2-7-komplettera-likhet-och-parametervarde',
    'ma1a/2-algebra/2-8-prov-algebra',

    // 3. Ekonomi och procent (procent/förändringsfaktor 17 % av NP)
    'ma1a/3-ekonomi/3-1-procent-grunder',
    'ma1a/3-ekonomi/3-2-forandringsfaktor',
    'ma1a/3-ekonomi/3-3-baklangesrakning-med-procent',
    'ma1a/3-ekonomi/3-4-upprepad-och-sammansatt-forandring',
    'ma1a/3-ekonomi/3-5-lon-och-ob-ersattning',
    'ma1a/3-ekonomi/3-6-vinstmarginal-och-prissattning',
    'ma1a/3-ekonomi/3-7-valutavaxling-och-blandning',
    'ma1a/3-ekonomi/3-8-lan-ranta-och-kalkylark',
    'ma1a/3-ekonomi/3-9-prov-ekonomi',

    // 4. Funktioner (23 % av NP, näst störst — grafavläsning = största bristen)
    'ma1a/4-funktioner/4-1-vardetabell-och-koordinatsystem',
    'ma1a/4-funktioner/4-2-linjara-funktioner',
    'ma1a/4-funktioner/4-3-lasa-av-grafer',
    'ma1a/4-funktioner/4-4-funktionsbegreppet-fx',
    'ma1a/4-funktioner/4-5-linjara-modeller-och-skarningspunkt',
    'ma1a/4-funktioner/4-6-exponentialfunktioner',
    'ma1a/4-funktioner/4-7-linjar-eller-exponentiell',
    'ma1a/4-funktioner/4-8-exponentiell-modell-ur-graf',
    'ma1a/4-funktioner/4-9-prov-funktioner',

    // 5. Talmönster (12 % av NP — alltid visuella figurmönster)
    'ma1a/5-talmonster/5-1-figurmonster-och-talfoljder',
    'ma1a/5-talmonster/5-2-formel-for-ett-monster',
    'ma1a/5-talmonster/5-3-bestam-figurnumret',
    'ma1a/5-talmonster/5-4-bord-och-stolar',
    'ma1a/5-talmonster/5-5-brakmonster',
    'ma1a/5-talmonster/5-6-icke-linjara-monster',
    'ma1a/5-talmonster/5-7-prov-talmonster',

    // 6. Sannolikhet (8 % av NP)
    'ma1a/6-sannolikhet/6-1-sannolikhet-grunder',
    'ma1a/6-sannolikhet/6-2-oberoende-handelser',
    'ma1a/6-sannolikhet/6-3-utan-aterlaggning',
    'ma1a/6-sannolikhet/6-4-komplementhandelse',
    'ma1a/6-sannolikhet/6-5-minst-en',
    'ma1a/6-sannolikhet/6-6-upprepade-handelser-och-jamforelse',
    'ma1a/6-sannolikhet/6-7-prov-sannolikhet',

    // 7. Statistik (5 % av NP)
    'ma1a/7-statistik/7-1-lagesmatt',
    'ma1a/7-statistik/7-2-tabeller-och-diagram',
    'ma1a/7-statistik/7-3-spridningsdiagram-och-korrelation',
    'ma1a/7-statistik/7-4-tvavagstabell',
    'ma1a/7-statistik/7-5-urval-och-felmarginal',
    'ma1a/7-statistik/7-6-prov-statistik',

    // 8. Geometri och bevis (6 % av NP — nästan bara A/bevis)
    'ma1a/8-geometri/8-1-area-och-omkrets',
    'ma1a/8-geometri/8-2-cirkeln',
    'ma1a/8-geometri/8-3-pythagoras-sats',
    'ma1a/8-geometri/8-4-formler-och-geometri',
    'ma1a/8-geometri/8-5-geometriska-monster',
    'ma1a/8-geometri/8-6-bevis',
    'ma1a/8-geometri/8-7-prov-geometri',
  ],

  // ───────── Omläsningskurs (Ma1b-spåret) ─────────
  // Sekvens = delmomentordningen INOM ett område — eleven jobbar i egen takt
  // men i denna ordning. Retrieval drar från N-1/N-3 inom området.
  // Sluggar för sidor som inte byggts än ignoreras av retrieval tills de finns.
  'omlasning': [
    // Algebra (8 delmoment, från "Detta kan jag Ma1b 3.5")
    'omlasning/algebra/uttryck',
    'omlasning/algebra/faktorisering',
    'omlasning/algebra/stalla-upp-och-tolka-uttryck',
    'omlasning/algebra/ekvationer',
    'omlasning/algebra/potensekvationer',
    'omlasning/algebra/formler',
    'omlasning/algebra/problemlosning-med-algebra',
    'omlasning/algebra/potenser-och-rotter',
    'omlasning/algebra/redo-att-tenta',

    // Ekonomi (3 delmoment)
    'omlasning/ekonomi/grunder-i-procent',
    'omlasning/ekonomi/forandringsfaktor',
    'omlasning/ekonomi/lan-ranta-amortering',
    'omlasning/ekonomi/redo-att-tenta',

    // Funktioner (7 delmoment)
    'omlasning/funktioner/tolka-grafer',
    'omlasning/funktioner/linjara-funktioner',
    'omlasning/funktioner/rata-linjens-ekvation',
    'omlasning/funktioner/funktionsbegreppet-fx',
    'omlasning/funktioner/exponentialfunktioner',
    'omlasning/funktioner/exponentialfunktioner-2',
    'omlasning/funktioner/exponentialekvation-fran-graf',
    'omlasning/funktioner/redo-att-tenta',
  ],

  // ───────── Omläsningskurs (Ma1a-spåret) ─────────
  // Ma1a är bredare men grundare än Ma1b: 4 områden (inkl. Sannolikhet), finare delmomentsteg.
  // Sluggar för sidor som inte byggts än ignoreras av retrieval tills de finns.
  'omlasning-1a': [
    // Algebra (7 delmoment, från "Detta kan jag ma1a 2.0")
    'omlasning-1a/algebra/forenkling',
    'omlasning-1a/algebra/grundlaggande-ekvationer',
    'omlasning-1a/algebra/ekvation-x-i-bada-led',
    'omlasning-1a/algebra/faktorisering',
    'omlasning-1a/algebra/ekvationer-med-parenteser',
    'omlasning-1a/algebra/ekvationer-med-namnare',
    'omlasning-1a/algebra/formler',
    'omlasning-1a/algebra/redo-att-tenta',

    // Ekonomi (4 delmoment)
    'omlasning-1a/ekonomi/forandringsfaktor',
    'omlasning-1a/ekonomi/upprepad-forandring',
    'omlasning-1a/ekonomi/lan-ranta-amortering',
    'omlasning-1a/ekonomi/lan-och-ranta-med-kalkylblad',
    'omlasning-1a/ekonomi/redo-att-tenta',

    // Sannolikhet (3 delmoment — nyskrivna)
    'omlasning-1a/sannolikhet/sannolikhet-grunder',
    'omlasning-1a/sannolikhet/beroende-sannolikhet',
    'omlasning-1a/sannolikhet/komplementhandelse',
    'omlasning-1a/sannolikhet/redo-att-tenta',

    // Funktioner (9 delmoment)
    'omlasning-1a/funktioner/vardetabell',
    'omlasning-1a/funktioner/koordinatsystem',
    'omlasning-1a/funktioner/grafer',
    'omlasning-1a/funktioner/linjara-funktioner',
    'omlasning-1a/funktioner/lasa-av-grafer',
    'omlasning-1a/funktioner/funktionsbegreppet-fx',
    'omlasning-1a/funktioner/exponentialekvationer',
    'omlasning-1a/funktioner/exponentialekvationer-2',
    'omlasning-1a/funktioner/exponentialekvationer-fran-graf',
    'omlasning-1a/funktioner/redo-att-tenta',
  ],

  // ───────── Prövning Ma2b ─────────
  // Skiljer sig från Ma1-omläsningen: områdena buntas i TVÅ deltentor med fasta
  // tillfällen (provdatumMa2 i site.config.ts) i stället för rullande mastery-tenta.
  // Områdesindelningen följer Simons prövningsmapp `Ma2b Prövning\` 1:1.
  // Varje del avslutas med en generalrepetition som blandar delens områden.
  'omlasning-2b': [
    // ══ DEL 1 ══
    // Ekvationssystem (6 delmoment)
    'omlasning-2b/ekvationssystem/funktionsbegreppet-fx',
    'omlasning-2b/ekvationssystem/rata-linjens-ekvation',
    'omlasning-2b/ekvationssystem/vad-ar-ett-ekvationssystem',
    'omlasning-2b/ekvationssystem/substitutionsmetoden',
    'omlasning-2b/ekvationssystem/additionsmetoden',
    'omlasning-2b/ekvationssystem/problemlosning-ekvationssystem',
    'omlasning-2b/ekvationssystem/redo-att-tenta',

    // Algebra och andragradare (8 delmoment)
    'omlasning-2b/andragradare/parentesmultiplikation',
    'omlasning-2b/andragradare/kvadreringsreglerna',
    'omlasning-2b/andragradare/konjugatregeln',
    'omlasning-2b/andragradare/enkla-andragradsekvationer',
    'omlasning-2b/andragradare/nollproduktmetoden',
    'omlasning-2b/andragradare/pq-formeln',
    'omlasning-2b/andragradare/andragradsfunktioner-grafiskt',
    'omlasning-2b/andragradare/andragradsfunktioner-algebraiskt',
    'omlasning-2b/andragradare/implikation-och-ekvivalens',
    'omlasning-2b/andragradare/redo-att-tenta',

    'omlasning-2b/del-1/generalrepetition',
    'omlasning-2b/del-1/ovningsprov-1',
    'omlasning-2b/del-1/ovningsprov-2',

    // ══ DEL 2 ══
    // Logaritmer och exponentialekvationer (4 delmoment)
    'omlasning-2b/logaritmer/potenslagar',
    'omlasning-2b/logaritmer/exponentialfunktioner',
    'omlasning-2b/logaritmer/tiologaritmer',
    'omlasning-2b/logaritmer/exponentialekvationer',
    'omlasning-2b/logaritmer/redo-att-tenta',

    // Statistik (4 delmoment)
    'omlasning-2b/statistik/lagesmatt',
    'omlasning-2b/statistik/spridningsmatt-och-ladagram',
    'omlasning-2b/statistik/normalfordelning',
    'omlasning-2b/statistik/regression-och-korrelation',
    'omlasning-2b/statistik/redo-att-tenta',

    // Geometri (6 delmoment)
    'omlasning-2b/geometri/vinklar',
    'omlasning-2b/geometri/likformighet',
    'omlasning-2b/geometri/topptriangel-och-transversalsatsen',
    'omlasning-2b/geometri/randvinkelsatsen',
    'omlasning-2b/geometri/kordasatsen',
    'omlasning-2b/geometri/koordinatgeometri',
    'omlasning-2b/geometri/redo-att-tenta',

    'omlasning-2b/del-2/generalrepetition',
    'omlasning-2b/del-2/ovningsprov-1',
    'omlasning-2b/del-2/ovningsprov-2',
  ],

  /**
   * Prövning/omläsning Ma2a — deltentor, datumen i provdatumMa2 (site.config.ts).
   * Ordningen följer Simons Classroom-kapitel, med två förkunskapssteg
   * inskjutna (nollproduktmetoden och funktionsbegreppet f(x)).
   * OBS: deltenta-indelningen går på tvärs mot kapitlen — räta linjen och
   * ekvationssystem hör till Del 2, inte Del 1. Områdena följer deltentorna.
   */
  'omlasning-2a': [
    // ── Del 1 ──
    'omlasning-2a/andragradare/enkla-andragradsekvationer',
    'omlasning-2a/andragradare/nollproduktmetoden',
    'omlasning-2a/andragradare/pythagoras-och-koordinatgeometri',
    'omlasning-2a/andragradare/parentesmultiplikation',
    'omlasning-2a/andragradare/kvadrerings-och-konjugatregeln',
    'omlasning-2a/andragradare/pq-formeln',
    'omlasning-2a/andragradare/andragradsfunktioner-grafiskt',
    'omlasning-2a/andragradare/andragradsfunktioner-algebraiskt',
    'omlasning-2a/andragradare/andragradsfunktioner-problemlosning',
    'omlasning-2a/andragradare/redo-att-tenta',
    'omlasning-2a/del-1/generalrepetition',
    'omlasning-2a/del-1/ovningsprov-1',
    'omlasning-2a/del-1/ovningsprov-2',
    // ── Del 2 ──
    'omlasning-2a/ekvationssystem/funktionsbegreppet-fx',
    'omlasning-2a/ekvationssystem/rata-linjens-ekvation',
    'omlasning-2a/ekvationssystem/rata-linjens-ekvation-algebraiskt',
    'omlasning-2a/ekvationssystem/grafisk-losning-av-ekvationssystem',
    'omlasning-2a/ekvationssystem/substitutionsmetoden',
    'omlasning-2a/ekvationssystem/additionsmetoden',
    'omlasning-2a/ekvationssystem/problemlosning-ekvationssystem',
    'omlasning-2a/ekvationssystem/redo-att-tenta',
    'omlasning-2a/potenser/potenslagar',
    'omlasning-2a/potenser/potensekvationer',
    'omlasning-2a/potenser/exponentialfunktioner',
    'omlasning-2a/potenser/exponentialekvationer',
    'omlasning-2a/potenser/redo-att-tenta',
    'omlasning-2a/statistik/lagesmatt',
    'omlasning-2a/statistik/spridningsmatt-och-ladagram',
    'omlasning-2a/statistik/normalfordelning',
    'omlasning-2a/statistik/redo-att-tenta',
    'omlasning-2a/del-2/generalrepetition',
    'omlasning-2a/del-2/ovningsprov-1',
    'omlasning-2a/del-2/ovningsprov-2',
  ],
};

/**
 * Hitta en lektions position i sin kurs-sekvens.
 * Returnerar -1 om lektionen inte finns i sekvensen.
 */
export function getLessonIndex(slug: string): { course: string; index: number } | null {
  for (const [course, seq] of Object.entries(sequences)) {
    const i = seq.indexOf(slug);
    if (i >= 0) return { course, index: i };
  }
  return null;
}

/**
 * Hämta slug för en lektion N positioner bakåt i sekvensen.
 * Returnerar null om position är utanför sekvensen.
 */
export function getPreviousSlug(slug: string, n: number): string | null {
  const pos = getLessonIndex(slug);
  if (!pos) return null;
  const targetIndex = pos.index - n;
  if (targetIndex < 0) return null;
  return sequences[pos.course][targetIndex];
}
