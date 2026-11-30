---
slug: "omlasning-2b/del-2/ovningsprov-1"
title: "Övningsprov 1 — Del 2"
course: omlasning-2b
moment: del-2
moment_title: "Del 2 — generalrepetition"
lesson_number: 2
lesson_total: 3

success_criteria:
  - Skriva ett helt prov för Del 2 på tid, utan ledtrådar och utan lösningar
  - Rätta dig själv och räkna dina poäng på samma sätt som läraren gör
  - Veta vilka delmoment du ska träna mer på innan du skriver Del 2

how_to:
  - Ta fram papper, penna och miniräknare, och lägg undan telefonen
  - Ställ en klocka på 60 minuter och gör alla åtta uppgifterna
  - Skriv hela lösningar, inte bara svar
  - Rätta först när tiden är slut, och räkna poängen enligt rutan nedan
  - Leta upp dina fel i felkartan och träna på just de delmomenten

worked_example_title: "Så skriver och rättar du provet"
worked_example: |
  ## Så skriver du provet

  Det här provet är byggt som det riktiga provet för Del 2: åtta uppgifter, samma sorts uppgifter i samma ordning.

  - **Papper, penna och miniräknare.** Inget annat.
  - **60 minuter.** Ställ en klocka.
  - **Inga lösningar öppna.** Öppna dem först när du är klar med alla åtta.
  - **Skriv hela lösningen.** Det är uträkningen som ger poäng.

  ## Så räknar du dina poäng

  Varje uppgift ger **1 poäng**. Högsta poäng är 8.

  | Uppgiften har | Så får du poäng |
  |---|---|
  | Inga deluppgifter | 1 poäng om allt är rätt |
  | a och b | Halv poäng per del |
  | a, b och c | En tredjedels poäng per del |

  - Rätt metod, men ett slarvfel i sista steget: **halva poängen** för den delen.
  - Bara ett svar, utan uträkning: **0 poäng**, även om svaret är rätt.

  **Godkänt är 5,5 av 8 poäng.**

  | Dina poäng | Vad det betyder |
  |---|---|
  | 5,5 eller mer | Du är redo för Del 2. |
  | 4 eller mer, men under 5,5 | Nästan. Träna på delmomenten där du tappade poäng, se felkartan. Skriv sedan övningsprov 2. |
  | Under 4 | Gå tillbaka till "Redo att tenta?"-sidorna för [Logaritmer och exponentialekvationer](/dbgy-matte/omlasning-2b/logaritmer/redo-att-tenta), [Statistik](/dbgy-matte/omlasning-2b/statistik/redo-att-tenta) och [Geometri](/dbgy-matte/omlasning-2b/geometri/redo-att-tenta). Träna där först. |

  ## Felkarta

  Hitta uppgiften där du tappade poäng. Gå till sidan i sista kolumnen och träna där.

  | Uppgift | Testar | Gå tillbaka till |
  |---|---|---|
  | 1 | Räkna med potenser | [Potenslagar](/dbgy-matte/omlasning-2b/logaritmer/potenslagar) |
  | 2a | Vad lg betyder | [Tiologaritmer](/dbgy-matte/omlasning-2b/logaritmer/tiologaritmer) |
  | 2b | Lösa lg x = ett tal | [Exponentialekvationer](/dbgy-matte/omlasning-2b/logaritmer/exponentialekvationer) |
  | 3a | Skriva en exponentialfunktion | [Exponentialfunktioner](/dbgy-matte/omlasning-2b/logaritmer/exponentialfunktioner) |
  | 3b | Lösa en exponentialekvation | [Exponentialekvationer](/dbgy-matte/omlasning-2b/logaritmer/exponentialekvationer) |
  | 4 | Medelvärde och median | [Lägesmått](/dbgy-matte/omlasning-2b/statistik/lagesmatt) |
  | 5 | Läsa av ett lådagram | [Spridningsmått och lådagram](/dbgy-matte/omlasning-2b/statistik/spridningsmatt-och-ladagram) |
  | 6 | Andelar i en normalfördelning | [Normalfördelning](/dbgy-matte/omlasning-2b/statistik/normalfordelning) |
  | 7 | Prognos och sorts samband | [Regression och korrelation](/dbgy-matte/omlasning-2b/statistik/regression-och-korrelation) |
  | 8a | Vinkelsumman i en triangel | [Vinklar](/dbgy-matte/omlasning-2b/geometri/vinklar) |
  | 8b | Medelpunktsvinkel och randvinkel | [Randvinkelsatsen](/dbgy-matte/omlasning-2b/geometri/randvinkelsatsen) |

exercises:
  E:
    - equation: "Uppgift 1a: Skriv som en potens: 3⁵ · 3⁹"
      answer: ["3^14", "3¹⁴"]
      solution: |
        Samma bas, multiplikation: addera exponenterna.
        3^(5+9) = **3¹⁴**

    - equation: "Uppgift 1b: Skriv som en potens: (6³)⁴"
      answer: ["6^12", "6¹²"]
      solution: |
        Potens av en potens: multiplicera exponenterna.
        6^(3·4) = **6¹²**

    - equation: "Uppgift 2a: Vad är lg 0,0001?"
      answer: ["−4", "-4", "lg 0,0001 = −4"]
      solution: |
        0,0001 = 1/10 000 = 10^(−4)

        **lg 0,0001 = −4**

    - equation: "Uppgift 2b: Lös ekvationen: lg x = 7"
      answer: ["10000000", "x = 10000000", "10^7", "10⁷"]
      solution: |
        lg x = 7 betyder att 10⁷ = x.

        **x = 10 000 000**

        Kontroll: lg 10 000 000 = 7, eftersom 10 000 000 har sju nollor ✓

    - equation: "Uppgift 3a: Ett kapital på 40 000 kr växer med 6 % per år. Skriv en funktion för beloppet efter t år."
      answer: ["y = 40000 · 1,06^t", "40000 · 1,06^t", "y = 40000*1.06^t", "40000*1.06^t", "f(t) = 40000 · 1,06^t", "y = 40000 · 1,06^x", "40000 · 1,06^x"]
      solution: |
        Startvärde: 40 000
        Ökning med 6 % ger förändringsfaktorn 1,06.

        **y = 40 000 · 1,06^t**

    - equation: "Uppgift 3b: Samma kapital, 40 000 kr som växer med 6 % per år. Efter hur många år har det vuxit till 50 000 kr? Svara med en decimal."
      answer: ["3,8", "3.8", "3,8 år", "t = 3,8"]
      solution: |
        40 000 · 1,06^t = 50 000
        1,06^t = 50 000 / 40 000 = 1,25

        Logaritmera båda leden:
        t · lg 1,06 = lg 1,25
        t = lg 1,25 / lg 1,06 ≈ 0,09691 / 0,02531 ≈ 3,83

        Efter **3,8 år**.

        Kontroll: 40 000 · 1,06^3,8 ≈ 49 914, nästan 50 000 ✓

    - equation: "Uppgift 4a: Bestäm medelvärdet av 14, 22, 19 och 25."
      answer: ["20"]
      solution: |
        Summan: 14 + 22 + 19 + 25 = 80
        Antal värden: 4

        80 / 4 = **20**

    - equation: "Uppgift 4b: Bestäm medianen av 26, 31, 18, 40 och 23."
      answer: ["26"]
      solution: |
        Sortera först: 18, 23, **26**, 31, 40

        Fem värden, så medianen är det mittersta: **26**

    - equation: "Uppgift 5a: Ett lådagram har minsta värdet 7, nedre kvartil 13, median 21, övre kvartil 30 och största värdet 48. Bestäm variationsbredden."
      answer: ["41"]
      solution: |
        Variationsbredd = största värdet − minsta värdet
        48 − 7 = **41**

    - equation: "Uppgift 5b: Samma lådagram (minsta 7, nedre kvartil 13, median 21, övre kvartil 30, största 48). Bestäm kvartilavståndet."
      answer: ["17"]
      solution: |
        Kvartilavstånd = övre kvartil − nedre kvartil
        30 − 13 = **17**

    - equation: "Uppgift 5c: Samma lådagram. Hur många procent av observationerna är mindre än övre kvartilen?"
      answer: ["75 %", "75", "75%"]
      solution: |
        Kvartilerna delar materialet i fyra delar med 25 % i varje.
        Under övre kvartilen ligger tre av de fyra delarna.

        3 · 25 % = **75 %**

    - equation: "Uppgift 6a: Restiden för en pendlingsresa är normalfördelad med medelvärdet 45 minuter och standardavvikelsen 5 minuter. Hur många procent av resorna tar längre tid än 55 minuter?"
      answer: ["2,5 %", "2.5 %", "2,5", "2.5", "2,5%", "2,3 %", "2,3", "2.3", "2,3%"]
      solution: |
        55 − 45 = 10, och 10 / 5 = 2 standardavvikelser över medelvärdet.

        Inom ± 2σ ligger 95 %. Utanför ligger 5 %.
        Hälften av dem ligger på den övre sidan: 5 / 2 = 2,5

        **2,5 %** av resorna tar längre tid än 55 minuter.
        (Med exakta värden blir det 2,3 %. Båda godtas.)

    - equation: "Uppgift 6b: Samma restid (medelvärdet 45 minuter, standardavvikelsen 5 minuter). Under en månad görs 3 000 resor. Ungefär hur många av dem tar kortare tid än 40 minuter?"
      answer: ["480", "480 st", "ca 480", "476"]
      solution: |
        45 − 40 = 5, alltså 1 standardavvikelse under medelvärdet.

        Inom ± 1σ ligger 68 %. Utanför ligger 32 %, alltså 16 % på varje sida.

        0,16 · 3 000 = **480 resor**

    - equation: "Uppgift 7a: Regressionslinjen y = 4x + 15 beskriver sambandet mellan antal timmar en elev pluggar inför ett prov (x) och elevens poäng på provet (y). Vad blir prognosen för x = 7?"
      answer: ["43", "43 poäng", "y = 43"]
      solution: |
        Sätt in x = 7:
        y = 4 · 7 + 15 = 28 + 15

        Prognosen är **43 poäng**.

    - equation: "Uppgift 7b: I ett spridningsdiagram ligger punkterna nära en linje som lutar uppåt när x ökar. Vilket slags samband visar det?"
      answer: ["Positivt", "positivt", "positiv", "positivt samband", "ett positivt samband", "starkt positivt", "starkt positivt samband"]
      solution: |
        När x ökar, ökar också y. Det är ett **positivt samband**.

        Punkterna ligger nära linjen, så sambandet är dessutom starkt.

    - equation: "Uppgift 8a: I en triangel är två av vinklarna 43° och 76°. Hur stor är den tredje vinkeln?"
      answer: ["61°", "61", "61 grader"]
      solution: |
        Vinkelsumman i en triangel är 180°.
        180 − 43 − 76 = **61°**

    - equation: "Uppgift 8b: En medelpunktsvinkel är 148°. Hur stor är randvinkeln på samma båge?"
      answer: ["74°", "74", "74 grader"]
      solution: |
        Randvinkelsatsen: randvinkeln är hälften av medelpunktsvinkeln.
        148 / 2 = **74°**

prev: del-2/generalrepetition
prev_lesson_title: "Generalrepetition — Del 2"
next: del-2/ovningsprov-2
next_lesson_title: "Övningsprov 2 — Del 2"
---

## Ett prov att öva på

Det här är ett helt prov för Del 2, med samma upplägg som det riktiga: åtta uppgifter från **Logaritmer och exponentialekvationer**, **Statistik** och **Geometri**, i samma ordning.

Talen är nya. Det du tränar på är att klara provet på tid, utan hjälp.

## Efteråt

Räkna dina poäng med rutan ovan. Leta sedan upp varje fel i felkartan. Det viktigaste med provet är att du får veta **vilket** delmoment du behöver träna på.

Har du redan fått 5,5 poäng eller mer? Skriv övningsprov 2 också, några dagar senare. Klarar du båda är du redo.
