<p align="center"><img src="icon-512.png" width="160" alt="Icona di Theuth"></p>

# Theuth

App di scrittura per romanzi e progetti narrativi, in italiano.

- **Archivio**: tutti i progetti come copertine, con ricerca e ultime pagine aperte.
- **Manoscritto**: editor di testo completo (stili di paragrafo, caratteri, grassetto, corsivo, elenchi, evidenziatore, trova e sostituisci, versioni, conteggio di parole e cartelle). Importa .docx, .txt e .md; esporta in Word, Markdown, testo e HTML.
- **Scheda progetto**: personaggi, luoghi, immagini, glossario e appunti, con obiettivo di parole e scadenza.
- **Mappa**: mappe mentali con idee collegate a personaggi e capitoli.
- **Aspetto**: *extra* (massimalista, trapunte e ricami) oppure *minimal* (solo la palette di base), con tema chiaro e scuro.

## Come si apre

È una pagina statica: basta servire la cartella (per esempio con GitHub Pages) e aprire `index.html`.

## Sincronizzazione tra dispositivi

La sincronizzazione usa i servizi di claude.ai (archivio privato, caricamento delle immagini, download) e funziona solo quando l'app è aperta da claude.ai.
Aperta altrove, per esempio su GitHub Pages, Theuth lavora in **modalità locale**: tutto si salva nel browser del dispositivo che stai usando.

## Caratteri

Kalnia, IM Fell English, EB Garamond, Pinyon Script, Libre Baskerville, Courier Prime, Crimson Pro, Work Sans, Montserrat e Arimo, da Google Fonts.

## Librerie

- [DOMPurify](https://github.com/cure53/DOMPurify) 3.5.0, inclusa in `purify.min.js` (licenza Apache-2.0 / MPL-2.0).
- [JSZip](https://stuk.github.io/jszip/) 3.10.1 e [mammoth](https://github.com/mwilliamson/mammoth.js) 1.8.0, caricate da CDN solo quando servono (esportazione e importazione .docx).
