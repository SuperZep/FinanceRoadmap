# FinanceRoadmap

Corso interattivo di educazione finanziaria per ragazzi dai 14 ai 19 anni, in italiano e inglese, con quiz dopo ogni lezione e diploma finale di **Investitore Junior**.

Interactive personal-finance course for teenagers (14-19), in Italian and English, with quizzes after every lesson and a final **Junior Investor** diploma.

## Il sito / The site

Sito statico (HTML, CSS, JavaScript senza librerie), pronto per GitHub Pages. Apri `index.html`.

Lezioni pronte: **1** (il denaro e le tue scelte), **2** (il budget), **3** (risparmiare con un obiettivo) e **7** (interesse composto, aperta come prototipo).

- `index.html`: percorso del corso, nome e codice classe, monete, serie di giorni, mazzo di ripasso.
- `lesson-N.html` + `assets/js/lessonN.js`: i passi di ogni lezione (gancio, spiegazione, gioco...).
- `assets/js/lesson-engine.js`: motore comune; aggiunge a ogni lezione il ripasso delle lezioni precedenti e il quiz finale all'80%.
- `assets/js/questions.js`: banca delle domande (IT/EN), ognuna legata a un concetto.
- `assets/js/store.js`: progressi nel browser (localStorage). Le lezioni si sbloccano solo superando il quiz della precedente. Le risposte sbagliate entrano nel mazzo di ripasso ed escono dopo 2 risposte giuste di fila.
- Ogni quiz completato genera un evento `quiz_completed` (schema in `store.js`) che finisce in una coda `outbox`. Al passo 3 basterà impostare `window.JRI_SYNC` per inviarlo a Supabase e mostrarlo nella dashboard del docente.

### Aggiungere una lezione

Copia `lesson-3.html` e `assets/js/lesson3.js`, cambia numero e passi, aggiungi le domande in `questions.js` e il link in `assets/js/course.js`.

### GitHub Pages

Settings → Pages → Build and deployment → Source: *Deploy from a branch* → scegli il branch e la cartella `/ (root)`.
