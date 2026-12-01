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

## Design
- Movimento: studio poetico notturno, con pannello di controllo compatto e grande area di anteprima.
- Principi: testo protagonista, controlli chiari, feedback immediato, estetica calma.
- Palette: antracite, avorio e viola-luce; il colore del testo resta personalizzabile.
- Tipografia: anteprima serif elegante, controlli sans-serif funzionali.
- Voce: concreta e creativa; payoff “Words in motion.” e CTA come “Carica un video” e “Esporta poesia”.
- Brand essence: trasformare una frase in un piccolo momento cinematografico.
- Evoluzione commerciale possibile: preset, effetti premium, salvataggio stili ed export avanzato.
