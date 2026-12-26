# Clearweek — requisiti frontend

## Obiettivo
Realizzare l'interfaccia assegnata al ruolo Frontend e Grafica (B) della Guida B, usando la repository originale e mantenendo intatti motore, API dati, schema, test, simulazione e contenuti demo di proprietà degli altri ruoli.

## Esperienza richiesta
- Landing in italiano e inglese, demo apribile senza account, accesso per codice e creazione classe locale.
- Calendario docente con mese/agenda, meteo settimanale, stato demo, navigazione tra mesi, aggiunta/modifica/eliminazione delle verifiche e pulsante «Sistema il mese».
- Semaforo aggiornato con `evaluate`/`light`, date alternative da `suggest`, previsioni da `weekForecast` e ottimizzazione da `optimize`; il frontend non duplica il motore.
- Anteprima prima/dopo con punteggio, giorni sereni, spostamenti bloccati e possibilità di applicare/annullare.
- Vista studente sola lettura, piano di studio di 14 giorni, esportazione iCalendar, condivisione WhatsApp e link studente/docente con avviso sul link modificabile.
- Preferenze lingua e tema; accessibilità da tastiera, focus visibile, icone più testo e supporto `prefers-reduced-motion`.

## Vincoli
- Il testo visibile usa chiavi di `src/i18n/en.json` e `src/i18n/it.json`; le chiavi nuove sono aggiunte in fondo e identiche nelle due lingue.
- La demo è fittizia, parte da `content/demo-class.json`, resta solo in memoria e si può ripristinare.
- Le classi non demo usano esclusivamente `DataApi`; nessun account, tracker o dato personale.
- Nessuna modifica a `src/engine/`, `src/data/`, `tests/`, `scripts/`, `supabase/` o `content/`.
- Branch di lavoro `b/frontend`; non modificare né pushare direttamente `main`.
- Responsive richiesto dalla guida: prove a 360, 390, 768, 1024 e 1440 px; sotto 640 px la griglia mensile diventa un'agenda verticale divisa per settimane, con meteo settimanale in testa; target tattili >=44 px, testo >=14 px, safe-area rispettate, nessun overflow orizzontale e nessuna funzione solo hover.
- Stile vincolato ai token esistenti: Poppins/Inter, indaco `#4338CA`, meteo con icona/parola/colore, angoli 16/10 px, movimento breve e disattivabile.

## Criteri di verifica
`npm test`, `npm run typecheck` e `npm run build` devono passare; la demo deve mostrare punteggio 74, settimana del 25 gennaio in tempesta, tre date suggerite e l'ottimizzazione esatta 74 → 25,33 con 3 mosse e test Italiano bloccato. Verificare anche route, responsive, export .ics e traduzioni IT/EN.

## Limiti dell'integrazione in questo passaggio
Il repository include la modalità Supabase ma non sono stati forniti valori di configurazione; la demo e le classi locali restano utilizzabili senza servizi remoti. Non si pubblica il sito né si cambia la visibilità del repository.

## Fonti
- Repository originale fornita dall'utente: https://github.com/Leopardi007AA/clearweek (clone locale, branch di lavoro `b/frontend`).
- Guida fornita dall'utente: `Clearweek_Guida_B_Frontend_Grafica.pdf`; criteri di rifinitura e responsive nelle pagine 22–23, checklist finale a pagina 29.
