# FinanceRoadmap

Corso interattivo di educazione finanziaria per ragazzi dai 14 ai 19 anni, in italiano e inglese, con quiz dopo ogni lezione e diploma finale di **Investitore Junior**.

Interactive personal-finance course for teenagers (14-19), in Italian and English, with quizzes after every lesson and a final **Junior Investor** diploma.

## Prototipo: lezione 7 / Prototype: lesson 7

Sito statico (HTML, CSS, JavaScript senza librerie), pronto per GitHub Pages. Apri `index.html` e poi la lezione 7.

- `index.html`: mappa del corso, nome e codice classe, mazzo di ripasso.
- `lesson-7.html` + `assets/js/lesson7.js`: gancio, spiegazione, gioco "Gara tra gemelli", regola del 72, inflazione, ripasso, quiz finale (80%).
- `assets/js/questions.js`: banca delle domande (IT/EN), ognuna legata a un concetto.
- `assets/js/store.js`: progressi nel browser (localStorage). Le lezioni si sbloccano solo superando il quiz della precedente. Le risposte sbagliate entrano nel mazzo di ripasso ed escono dopo 2 risposte giuste di fila.
- Ogni quiz completato genera un evento `quiz_completed` (schema in `store.js`) che finisce in una coda `outbox`. Al passo 3 basterà impostare `window.JRI_SYNC` per inviarlo a Supabase e mostrarlo nella dashboard del docente.

### GitHub Pages

Settings → Pages → Build and deployment → Source: *Deploy from a branch* → scegli il branch e la cartella `/ (root)`.
