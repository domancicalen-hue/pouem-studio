# Pou’em Studio — Words in motion.

## Obiettivo
Editor privato per creare video verticali di citazioni e poesie con un flusso rapido: caricare un video, inserire il testo, scegliere font, dimensione, larghezza massima, posizione e animazione, quindi esportare un video.

## Prima versione
- Video locale caricato dall’utente, senza upload remoto.
- Anteprima canvas in tempo reale.
- Testo con a capo automatico in base alla larghezza massima.
- Controlli manuali per font, dimensione, colore, posizione, interlinea e durata.
- Animazioni: macchina da scrivere fluida, dissolvenza, salita morbida, comparsa per parole, statico.
- Audio originale mantenuto nell’esportazione quando il browser lo consente.
- Output WebM compatibile con TikTok/CapCut; predisposizione per export MP4 tramite FFmpeg in una fase successiva.

## Architettura modulare
- `public/index.html`: struttura dell’interfaccia e route manifest.
- `public/styles.css`: design editoriale scuro, leggibile su smartphone e desktop.
- `public/app.js`: stato editor, layout del testo, animazioni, effetti e registrazione.
- Ogni effetto visivo è una funzione indipendente, così si potranno aggiungere bioluminescenza, glitter, particelle e preset senza riscrivere l’editor.

## Libreria audio pre-vendita
- La libreria audio è un modulo previsto prima della vendita di Pou’em Studio, ma resta separato dal nucleo dell’editor per non appesantire o destabilizzare il flusso principale.
- La prima versione conterrà 8–12 musiche originali o con diritti verificati, organizzate per atmosfera: pioggia e malinconia, pianoforte e poesia, notte e nebbia, mare e paesaggio, cinema, tempesta, meditazione e natura.
- L’utente potrà scegliere tra “Libreria Pou’em” e “Audio dal dispositivo”; l’importazione locale già esistente resterà disponibile e non verrà sostituita.
- Ogni brano avrà titolo, categoria, durata, anteprima, stato dei diritti e comando “Usa nel video”. Il file completo verrà caricato o recuperato solo quando selezionato, evitando di gonfiare il pacchetto iniziale dell’app.
- La struttura dovrà permettere in seguito preferiti, ricerca, pacchetti tematici, aggiornamento del catalogo e sincronizzazione remota senza rendere obbligatorio un account nella prima versione.
- La prima libreria esterna sarà volutamente non protetta: i file potranno essere recuperati dagli utenti, perché il costo di una protezione premium completa non è giustificato nella fase iniziale. La monetizzazione si concentrerà quindi sulle funzioni dell’app e sull’export senza watermark, non sull’occultamento dei brani.
- Ogni brano dovrà avere una regola d’uso visibile: utilizzo nei video consentito secondo la licenza Pou’em, divieto di rivendere o ridistribuire il file audio come prodotto autonomo e divieto di rivendicarlo come propria composizione.
- Per ogni brano generato con Suno dovranno essere conservati titolo, data di creazione, piano attivo e prova dei diritti commerciali. Non inserire brani creati con un piano gratuito finché la licenza non è stata verificata.

## Design
- Movimento: studio poetico notturno, con pannello di controllo compatto e grande area di anteprima.
- Principi: testo protagonista, controlli chiari, feedback immediato, estetica calma.
- Palette: antracite, avorio e viola-luce; il colore del testo resta personalizzabile.
- Tipografia: anteprima serif elegante, controlli sans-serif funzionali.
- Voce: concreta e creativa; payoff “Words in motion.” e CTA come “Carica un video” e “Esporta poesia”.
- Brand essence: trasformare una frase in un piccolo momento cinematografico.
- Evoluzione commerciale possibile: preset, effetti premium, libreria audio, salvataggio stili ed export avanzato.
