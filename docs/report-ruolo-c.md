# Report tecnico — ruolo C, Motore e Dati

**Progetto:** Clearweek  
**Hackathon:** Cosmo Hacks 2026  
**Ruolo:** C — Motore e Dati  
**Data:** 23 dicembre 2026  
**Branch:** `c/verify`  
**Pull Request:** [PR #1](https://github.com/Leopardi007AA/clearweek/pull/1)

## Risultato della consegna

La parte C è stata sviluppata e pubblicata sul branch `c/verify`. Il lavoro comprende la documentazione del motore, i test dei casi limite, l’integrazione opzionale con Supabase, la simulazione riproducibile e il grafico dei risultati.

Il branch non modifica `main`. La Pull Request è pronta per la revisione e il merge dopo il passaggio della CI.

## Funzioni implementate

### Documentazione del motore

È stato creato [`docs/ENGINE.md`](ENGINE.md). Il documento spiega:

- il modello di calcolo in quattro passaggi;
- il carico giornaliero e la formula dello score;
- il semaforo verde, giallo e rosso;
- la scelta delle date alternative;
- l’ottimizzatore `optimize`;
- i vincoli sulle verifiche bloccate, sui festivi e sui 14 giorni massimi di spostamento;
- l’esempio della classe demo 3B;
- i comandi per riprodurre ogni numero.

L’esempio della classe demo riproduce lo score `74`, il risultato ottimizzato `25.33` e i `3` spostamenti previsti.

### Test dei casi limite

È stato aggiunto `tests/engine.edge.test.ts` con 16 test sui casi richiesti dalla guida:

- spread di un solo giorno;
- finestre di studio che attraversano weekend e festività;
- verifiche nello stesso giorno;
- verifiche bloccate;
- limite di spostamento di 14 giorni;
- determinismo dell’ottimizzatore;
- calendario già sereno;
- esclusione della data richiesta dai suggerimenti;
- soglie esatte di 2,5 e 4 ore;
- passaggi 31 dicembre/1 gennaio;
- anni bisestili;
- indipendenza dello score dall’ordine della lista;
- classe vuota.

Non sono stati rilevati bug nel motore. È stato aumentato a 15 secondi il timeout della property test esistente, perché il test esegue 300 calendari casuali e può superare il timeout predefinito di Vitest durante la suite completa.

### API Supabase

Sono stati aggiunti:

- `src/data/api.supabase.ts`;
- `src/data/index.ts`;
- `tests/api.supabase.test.ts`;
- la dipendenza `@supabase/supabase-js`.

L’API Supabase usa esclusivamente le quattro RPC previste dallo schema:

- `create_class`;
- `get_class`;
- `save_assessment`;
- `delete_assessment`.

Non vengono usati accessi diretti alle tabelle tramite `.from(...)`. La configurazione del client disabilita sessione persistente, auto-refresh e rilevamento della sessione nell’URL.

L’API valida nel browser i dati principali prima della chiamata di rete:

- nome classe da 1 a 60 caratteri;
- materia da 1 a 40 caratteri;
- ore tra 0,5 e 20;
- spread intero tra 1 e 14;
- date nel formato `YYYY-MM-DD`;
- preavviso tra 0 e 30 giorni.

Se Supabase è configurato ma mancano URL o chiave pubblica, l’app emette una sola warning e torna alla modalità locale. Le chiavi che iniziano con `sb_secret_` o contengono `service_role` vengono rifiutate.

### Schema Supabase

Lo schema è stato caricato nel progetto collegato `kabnknbrbzktmyrqugtg`.

Sono presenti le tabelle:

- `public.classes`;
- `public.assessments`.

Entrambe hanno RLS attivo. Non sono presenti policy dirette sulle tabelle. Il browser può usare solo le quattro funzioni RPC concesse.

Il linter Supabase segnala le funzioni `SECURITY DEFINER` esposte ai ruoli anonimo e autenticato. In questo progetto è il comportamento previsto, perché le RPC costituiscono l’unico livello pubblico di accesso ai dati. Segnala anche RLS senza policy, che è la scelta intenzionale per impedire letture dirette.

## Simulazione e risultati

La simulazione usa 500 classi fittizie, 8 verifiche per classe e seme 42. Le date sono generate in modo indipendente e poi ottimizzate con il motore deterministico.

| Scenario | Score medio prima → dopo | Riduzione | Verifiche spostate per classe |
| --- | ---: | ---: | ---: |
| Mese normale, 20 giorni scolastici | 88.3 → 46.9 | 47% | 3.6 |
| Fine quadrimestre, 10 giorni scolastici | 130.5 → 48.6 | 63% | 5.4 |
| Mese normale con 30% di verifiche bloccate | 88.3 → 50.8 | 42% | 3.2 |

Questi numeri sono simulati e non misurati su scuole reali. Il dettaglio dell’output è disponibile in [`docs/results.md`](results.md), mentre il grafico è in [`docs/img/results.png`](img/results.png).

## Verifiche finali

La suite finale ha prodotto questi risultati:

- `npm test`: **6 file, 55 test passati**;
- `npm run typecheck`: passato;
- `npm run simulate`: output coerente con i valori della guida;
- `git diff --check`: passato;
- nessun file `.env` committato;
- nessuna chiave reale, password o token inserito nel repository.

I testi che contengono `sb_secret_` e `service_role` sono solo controlli automatici e commenti di sicurezza. Non sono credenziali operative.

## Commit prodotti

- `8ddb524` — `docs: explain deterministic scheduling engine`
- `d7bb66c` — `feat: add edge coverage and Supabase data API`

Il report corrente viene aggiunto al branch con un commit separato per mantenerlo facilmente individuabile nella cronologia.

## Limiti tecnici dichiarati

L’ottimizzatore è greedy. A ogni passaggio sceglie la mossa che riduce maggiormente lo score, ma non garantisce il calendario matematicamente ottimo.

Il motore considera le date, le ore di studio, lo spread, i weekend, le festività e il preavviso. Non considera i compiti delle altre materie, la disponibilità dei docenti, le aule, le gite o altri vincoli organizzativi reali.

Il sistema usa codici segreti senza account. È adatto alla demo e a classi senza dati sensibili. Un prodotto reale dovrebbe aggiungere rate limiting, gestione degli account e controlli più forti sui tentativi di indovinare i codici.

## Prossimi passi per il team

1. Attendere la CI della Pull Request.
2. Far revisionare il branch e fare il merge in `main`.
3. Configurare su Vercel `VITE_DATA_MODE=supabase`, l’URL del progetto e la chiave publishable.
4. Eseguire il collaudo manuale con un codice docente e uno studente.
5. Verificare che il codice studente non mostri il codice docente.
6. Eliminare eventuali classi di prova create durante il collaudo.
