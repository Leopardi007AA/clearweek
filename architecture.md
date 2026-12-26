# Clearweek — architettura e design frontend

## Architettura
- Applicazione SPA statica React + TypeScript + Vite; i percorsi condivisibili usano hash routing (`#/`, `#/demo`, `#/new`, `#/c/:code`, `#/t/:code`). Nessun server o database richiesto per la demo.
- Il livello UI (`src/ui/`) usa `src/data/types.ts` e l'istanza `DataApi` come unica interfaccia ai dati delle classi. La demo importa `content/demo-class.json`, fissa `today` all'11 gennaio 2027, vive in memoria e si resetta dalla sorgente.
- Tutti i calcoli derivano da `src/engine/engine.ts`: `dailyLoad`, `score`, `weekForecast`, `calmDays`, `evaluate`, `light`, `suggest` e `optimize`. Date trattate come stringhe ISO e manipolate con helper UTC del motore.
- I testi provengono dai dizionari IT/EN. Le preferenze di lingua e tema sono salvate nel browser con gestione degli errori storage.
- `index.html` è l'ingresso statico; `vercel.json` fornisce il fallback SPA. File ICS generato nel browser; link di condivisione costruiti dalla origin corrente.
- SVG inline, CSS semplice e controlli HTML nativi; nessuna libreria visuale, immagine stock, analytics o tracker.

## Direzione di design
- **Movimento:** visual design system di Clearweek, contemporaneo e rassicurante, con una metafora meteorologica funzionale.
- **Principi:** serenità prima dei numeri; risultati sempre spiegati; gerarchia chiara; accessibilità integrata nel layout.
- **Colore:** tokens.css è la fonte di verità; indaco `#4338CA` guida le azioni, verde/ambra/rosso rappresentano il meteo con contrasto misurato e mai come unico segnale.
- **Layout:** dashboard editoriale con header leggero, hero ariosa per la landing e calendario protagonista; desktop a griglia del mese, sotto 640 px agenda verticale divisa in sezioni settimanali, ciascuna con la previsione meteo settimanale in testa.
- **Elementi distintivi:** pittogrammi meteo SVG originali; chip del meteo con icona+etichetta; confronti prima/dopo con barre giornaliere leggibili.
- **Interazione:** feedback immediato, dialoghi nativi usabili con tastiera, conferma per eliminazioni, nessuna animazione necessaria per capire gli stati.
- **Animazione:** transizioni entro 250 ms; rispettare `prefers-reduced-motion`.
- **Tipografia:** Poppins 600 per titoli e Inter 400/500/600 per UI e testo, `system-ui` come fallback.
- **Essenza del brand:** una settimana scolastica più serena, per docenti e studenti; chiara, equa, pratica.
- **Voce:** breve, amichevole e non colpevolizzante. Esempi: «Questa data è pesante.» / «Bene. Hai mantenuto serena la 3B.»
- **Logo:** sole che emerge dietro una nuvola, wordmark Clearweek in Poppins 600, indaco su fondo trasparente; favicon col solo pittogramma.

## Fonti
- Repository originale fornita dall'utente: https://github.com/Leopardi007AA/clearweek (clone locale, branch di lavoro `b/frontend`).
- Guida fornita dall'utente: `Clearweek_Guida_B_Frontend_Grafica.pdf`, in particolare specifiche responsive e target tattili a pagina 23.
