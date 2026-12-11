# FinanceRoadmap

Corso interattivo di educazione finanziaria per ragazzi dai 14 ai 19 anni, in italiano e inglese, con quiz dopo ogni lezione e diploma finale di **Investitore Junior**.

Interactive personal-finance course for teenagers (14-19), in Italian and English, with quizzes after every lesson and a final **Junior Investor** diploma.

## Il sito / The site

Sito statico (HTML, CSS, JavaScript senza librerie), pronto per GitHub Pages. Apri `index.html`.

Lezioni pronte: **1-12** (scelte, budget, risparmio, conto e carte, stipendio e tasse, debiti, interesse composto, azioni/obbligazioni/ETF, diversificazione e truffe, asset e tassi BCE/FED, scuole di pensiero sul portafoglio, cripto e assicurazioni) e **13** (gioco "La vita in 10 anni", piano personale in PDF, esame finale di 20 domande da tutte le lezioni e diploma in PDF su `diploma.html`). Il corso ora ha 13 lezioni: la finale con l'esame è la 13. Ogni lezione si apre solo superando il quiz della precedente; il docente può vederla comunque aggiungendo `?anteprima` all'indirizzo (es. `lesson-6.html?anteprima`).

- `index.html`: percorso del corso, nome e codice classe, monete, serie di giorni, mazzo di ripasso.
- `lesson-N.html` + `assets/js/lessonN.js`: i passi di ogni lezione (gancio, spiegazione, gioco...).
- `assets/js/pdf.js` e `assets/js/diploma.js`: PDF del piano e del diploma, generati nel browser senza librerie esterne.
- `assets/js/charts.js`: piccoli grafici a linee in SVG (lezioni 8-11).
- `assets/js/lesson-engine.js`: motore comune; aggiunge a ogni lezione il ripasso delle lezioni precedenti e il quiz finale all'80%.
- `assets/js/questions.js`: banca delle domande (IT/EN), ognuna legata a un concetto.
- `assets/js/store.js`: progressi nel browser (localStorage). Le lezioni si sbloccano solo superando il quiz della precedente. Le risposte sbagliate entrano nel mazzo di ripasso ed escono dopo 2 risposte giuste di fila.
- Ogni quiz completato genera un evento `quiz_completed` (schema in `store.js`) che finisce in una coda `outbox`; `assets/js/sync.js` la invia a Supabase quando lo studente è entrato in una classe.

### Classifica e area docente (Supabase)

- `leaderboard.html`: classifica della propria classe, con podio. Mostra solo nickname, avatar e punti.
- `teacher.html`: il docente crea una classe (codice + password) e vede nomi completi, % migliore per lezione, tentativi, concetti sbagliati; esporta in CSV e può togliere uno studente.
- Punti: miglior % di ogni quiz × 10, +300 per lezione superata, +20 per giorno di serie (max 30).
- `supabase/schema.sql`: tabelle con RLS senza policy (nessun accesso diretto) e funzioni RPC che controllano chi chiama. Lo studente è riconosciuto da un segreto casuale nel browser (nel database solo l'impronta sha256); la password docente è salvata con bcrypt.
- `assets/js/config.js`: URL del progetto e chiave pubblica (publishable).
- Limite noto: i quiz si correggono nel browser, quindi uno studente esperto potrebbe falsificare un risultato. Il server ricalcola percentuale e superamento e accetta solo valori coerenti.

### Aggiungere una lezione

Copia `lesson-3.html` e `assets/js/lesson3.js`, cambia numero e passi, aggiungi le domande in `questions.js` e il link in `assets/js/course.js`.

### GitHub Pages

Settings → Pages → Build and deployment → Source: *Deploy from a branch* → scegli il branch e la cartella `/ (root)`.

## Corso 2: Investitore Professionale (`pro/`)

Secondo livello, più tecnico, per chi ha finito Investitore Junior o per adulti con basi solide. Stesso motore (lezioni a passi, ripasso dilazionato, quiz all'80% che sblocca il modulo successivo, `?anteprima` per il docente), progressi separati nel browser (chiave `jri-pro-progress-v1`) e tema grafico proprio. Link dalla home del corso Junior.

1. Analisi di bilancio: i tre prospetti collegati, cruscotto degli indici con DuPont, caccia ai segnali d'allarme.
2. Valutazione d'azienda: CAPM e WACC, **calcolatore DCF** con tabella di sensibilità, multipli dei comparabili, scenari e margine di sicurezza.
3. Obbligazioni avanzate: prezzo, duration e convessità con shock dei tassi, curva dei tassi, spread di credito e rating.
4. Macroeconomia e cicli: gioco "Sei la BCE", regola di Taylor, QE/QT, ciclo economico, falchi e colombe.
5. Teoria del portafoglio: **frontiera efficiente interattiva** (2 e 3 asset), portafoglio tangente e CML, CAPM e alfa, fattori.
6. Rischio e performance: laboratorio con Sharpe, Sortino, max drawdown, VaR; matematica dei drawdown; trappola del backtest.
7. Derivati: futures e margin call, call e put, **costruttore di strategie con payoff**, Black-Scholes e greche.
8. Investimenti alternativi: illiquidità, mappa degli alternativi, costi "2 e 20", rendimenti lisciati.
9. Finanza comportamentale: prospect theory, riconosci il bias, bolle e crash storici, regole personali (IPS).
10. Fiscalità, regole ed ESG: 26% / 12,5% / cripto 33%, minusvalenze, bollo e regimi, MiFID II e KID, greenwashing.
11. Progetto ed esame finale: caso aziendale, DCF e decisione, portafoglio con vincoli, memo d'investimento in PDF, esame di 20 domande e diploma PDF (`pro/diploma.html`).

File: `pro/modulo-N.html` + `pro/assets/js/mN.js`; `pro/assets/js/fin.js` (matematica finanziaria), `xychart.js` (grafici XY), `questions-pro.js` (100 domande), `diploma-pro.js` (PDF). Il motore e i file comuni stanno in `assets/js/` e sono condivisi con il corso Junior.

Classifica e area docente includono anche il corso Pro: sul server i moduli 1-11 diventano le lezioni 101-111 (`window.JRI_LESSON_OFFSET`), con stessi studenti e classi. Nell'area docente c'è un selettore Junior / Pro.
