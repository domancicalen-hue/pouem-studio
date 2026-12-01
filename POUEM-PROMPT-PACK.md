# Pou’em — prompt pack internazionale

## 1. Prompt principale per Gemini: ricerca di testi internazionali

Copia questo prompt e cambia solo il tema tra parentesi quadre.

```text
Act as a literary researcher and multilingual editor for a short-form video project called Pou’em Studio.

Find 12 real, lesser-known but high-quality texts connected to this theme: [THEME]. Search internationally, not only in English. Include poetry, short prose, letters, diaries, oral traditions, song-free literary fragments, and public-domain writings from different countries and periods.

Strict rules:
1. Never invent a quotation, title, author, date, language, or source.
2. Never attribute a text to an author unless the attribution is supported by a reliable source.
3. Prefer texts that are public domain or whose rights status can be checked. If the status is uncertain, write “rights status unclear” instead of guessing.
4. Do not return famous quotations unless they are unusually relevant and necessary.
5. Avoid texts that are hateful, violent, sexually explicit, politically extremist, or likely to create moderation problems.
6. Keep the original wording exactly as found. If there are variants, show the variant and explain the difference.
7. Do not silently shorten a text. Provide a separate suggested excerpt only after the full text or a clearly marked excerpt from the source.
8. For every non-English text, provide a natural English translation and a literal translation when the difference matters.
9. Also provide an Italian explanation of the meaning, emotional tone, cultural context, and any ambiguity.
10. The final text must be suitable for a vertical video of 8–25 seconds. Suggest a safe on-screen excerpt of 1–6 short lines, but do not alter the original without marking omissions.

Return the results in this exact structure for every item:

ITEM 01
- Theme:
- Country / cultural context:
- Author:
- Title:
- Original language:
- Date or period:
- Full original text or source-faithful excerpt:
- Natural English translation:
- Literal English translation, if useful:
- Italian meaning and context:
- Suggested video excerpt, clearly marked:
- Rights status: public domain / permission likely required / unclear
- Why the status is believed to be this:
- Primary source URL:
- Secondary verification URL:
- Search terms used:
- Confidence: high / medium / low

Before finalizing, perform a second verification pass. Remove every item whose wording, attribution, source, translation, or rights status cannot be defended. End with a short list called “Items rejected during verification” and explain why each was rejected.
```

## 2. Prompt breve per Gemini: un singolo testo già pronto per il video

```text
Research one real, lesser-known literary text for a vertical video about [THEME]. Choose an international author or tradition and avoid famous overused quotes.

Return:
1. original text exactly as sourced;
2. author, title, language, date and country;
3. a natural English translation;
4. an Italian explanation of the meaning;
5. a 10–18 second video adaptation with line breaks, clearly labelled “adapted excerpt”;
6. reliable source links;
7. rights status and what must be credited;
8. a one-sentence caption in English;
9. five non-spam hashtags.

Never invent or silently rewrite text. If verification is insufficient, say so and choose another text.
```

## 3. Prompt per trasformare una selezione in un copione Pou’em

```text
Turn the verified text below into a calm vertical-video script for Pou’em Studio.

Audience: international, with English as the main language.
Duration: 12–20 seconds.
Tone: cinematic, quiet, intimate, literary.
Do not add new poetic ideas and do not change the meaning.
Use short readable lines, maximum 42 characters per line when possible.
Create:
- on-screen English text;
- optional Italian meaning for my private review only;
- timing per line;
- suggested text animation;
- suggested background mood;
- final attribution card;
- caption and hashtags.

Verified source text:
[PASTE TEXT HERE]

Verified attribution and source:
[PASTE DETAILS HERE]
```

## 4. Prompt Meta AI — foto di un luogo magnifico, movimento naturale

Per risultati coerenti con l’app usare immagini verticali 9:16. Se Meta AI accetta solo il formato orizzontale, aggiungere “wide 16:9 master, keep the subject centered for a later vertical crop”.

```text
Animate this still image into a realistic, cinematic vertical 9:16 background video for a poetry and quote reel.

Preserve the original place, architecture, colors, season, perspective and atmosphere. Add only subtle natural movement: slow clouds, delicate leaves, gentle water motion, distant mist and a very slow cinematic camera drift. Keep the center and lower-middle area calm and visually clean so readable text can be added later.

No people appearing suddenly, no new objects, no fantasy elements, no text, no logos, no music, no cuts, no camera shake, no fast zoom, no surreal distortion, no oversaturated colors, no AI-looking motion.

Duration: 6–8 seconds. Motion: slow, elegant, documentary-like. Create a seamless-feeling loop with a natural beginning and ending.
```

## 5. Prompt Meta AI — pioggia su finestra o strada

```text
Animate this image into a realistic vertical 9:16 cinematic background for a quiet poem video.

Preserve the original composition and lighting. Add gentle rain falling at a natural speed, a few water drops slowly moving on the glass, soft reflections and an almost imperceptible camera movement. Keep the center area readable and avoid placing high-contrast motion behind the future text.

No people, no new buildings, no extra cars, no lightning, no dramatic storm, no text, no logos, no music, no cuts, no artificial warping, no rapid motion, no horror mood.

Mood: contemplative, intimate, believable, like a real film shot. Duration: 6–8 seconds. Vertical 9:16. Make the motion subtle enough to support poetry rather than distract from it.
```

## 6. Prompt Meta AI — ambiente naturale, mare, foresta o nebbia

```text
Create a subtle realistic motion video from this still image for a vertical literary reel.

Keep the original scene unchanged. Add restrained environmental motion appropriate to the image: [ocean waves / tree branches / drifting fog / moving grass / soft snowfall]. Use slow documentary cinematography, natural light and realistic physics. Reserve a quiet low-detail zone in the middle or lower third for white or warm text.

Do not invent animals, people, buildings or objects. Do not change the season or time of day. No text, watermark, logo, music, jump cuts, aggressive zoom, glitch, fantasy effect, plastic AI texture or exaggerated parallax.

Duration: 6–8 seconds. Format: vertical 9:16. The result should feel like a real atmospheric shot, not an AI demonstration.
```

## 7. Prompt per mantenere coerenza tra una serie di video

```text
Use this image as the visual reference for a series called Pou’em Studio.

Create a restrained cinematic motion background with the same color palette, contrast, camera distance and emotional tone as the reference. Every movement must remain slow and realistic. Keep a consistent text-safe area in the lower-middle portion of the frame across the series.

Series style: quiet, poetic, natural, premium, international.
Avoid visual novelty for its own sake. The background must support the words.
No text, logos, people generated from nothing, surreal motion, oversaturation or rapid transitions.
```

## 8. Regola pratica per l’uso dei risultati

Prima di pubblicare un testo trovato con Gemini, controllare sempre manualmente il link primario, l’autore, la lingua e la versione originale. Gemini può aiutare a cercare e tradurre, ma non deve essere considerato da solo una prova di attribuzione o di dominio pubblico.

Per i video generati da una foto, conservare l’immagine di partenza e usare sempre una descrizione che chieda movimento naturale, nessun testo e nessun logo. Il testo va aggiunto dopo in Pou’em Studio: in questo modo il prompt visivo resta riutilizzabile e la grafica rimane sotto il tuo controllo.

## 9. Prompt italiani pronti per Gemini

Sì, puoi scrivere a Gemini in italiano. Usa questo prompt quando vuoi capire bene il testo prima di pubblicarlo in inglese:

```text
Agisci come un ricercatore letterario e come un traduttore per il progetto internazionale Pou’em.

Sto cercando poesie, frasi poetiche, brevi testi, lettere, diari o frammenti letterari internazionali poco conosciuti sul tema: [SCRIVI QUI IL TEMA].

Parlami e spiegami tutto in italiano, perché devo capire bene ciò che sto scegliendo. Cerca testi reali provenienti da Paesi diversi, non soltanto dagli Stati Uniti o dal Regno Unito. Preferisci testi belli, intensi e adatti a un video verticale di 8–25 secondi.

Per ogni proposta dammi esattamente:

1. autore;
2. titolo;
3. Paese e contesto culturale;
4. lingua originale;
5. data o periodo;
6. testo originale completo oppure un estratto fedele, indicando chiaramente quale dei due stai fornendo;
7. traduzione naturale in italiano, per farmi capire il significato;
8. spiegazione italiana del significato, dell’atmosfera e delle eventuali ambiguità;
9. traduzione naturale in inglese, pronta per essere pubblicata;
10. versione inglese divisa in righe brevi per un video verticale;
11. autore, titolo, fonte primaria e fonte secondaria;
12. stato dei diritti: dominio pubblico, autorizzazione probabilmente necessaria oppure situazione incerta;
13. cosa devo citare nella descrizione del video;
14. una didascalia inglese breve;
15. cinque hashtag internazionali non generici.

Regole obbligatorie:

- non inventare mai autore, titolo, testo, data o fonte;
- non attribuire una frase a un autore famoso senza una fonte affidabile;
- non modificare il testo originale senza indicare le omissioni;
- non definire un testo di dominio pubblico se non puoi motivarlo;
- se il testo non è verificabile, scrivi “non verificato” e non inserirlo tra le proposte principali;
- evita testi violenti, discriminatori, estremisti o inadatti ai social;
- proponi testi poco conosciuti, ma non sacrificare la qualità o la verificabilità;
- prima di concludere controlla nuovamente autore, testo, traduzione e link.

Alla fine crea due sezioni separate:

A. “Scelta consigliata per Pou’em” — la proposta migliore, spiegata in italiano.
B. “Controlli ancora necessari” — tutto ciò che devo verificare personalmente prima della pubblicazione.
```

## 10. Prompt italiani pronti per Meta AI

Puoi parlare a Meta AI in italiano. Per un risultato più affidabile, descrivi sempre il movimento che vuoi e quello che deve essere vietato.

### Luogo naturale o paesaggio

```text
Anima questa immagine trasformandola in un video verticale realistico 9:16, da usare come sfondo per una poesia o una citazione.

Mantieni identici il luogo, l’architettura, i colori, la stagione, la prospettiva e l’atmosfera dell’immagine originale. Aggiungi soltanto movimenti naturali e molto delicati: nuvole lente, foglie mosse da un vento leggero, acqua che si muove piano, foschia distante e un movimento cinematografico quasi impercettibile della camera.

Lascia il centro e la parte medio-bassa dell’immagine abbastanza semplici e leggibili, perché in seguito aggiungerò del testo con Pou’em Studio.

Non aggiungere persone, animali, edifici o oggetti nuovi. Non inserire testo, loghi, musica o filigrane. Non usare tagli, zoom veloci, tremolii, deformazioni, colori troppo saturi o movimenti dall’aspetto artificiale.

Durata: 6–8 secondi. Movimento lento, elegante e realistico, come una ripresa documentaristica. L’inizio e la fine devono essere naturali per permettere un eventuale loop.
```

### Pioggia su finestra o strada

```text
Anima questa immagine creando un video verticale realistico 9:16 per un video poetico tranquillo.

Conserva la composizione e la luce originali. Aggiungi una pioggia delicata e realistica, alcune gocce che scorrono lentamente sul vetro, riflessi morbidi e un movimento della camera quasi impercettibile. Mantieni libera e leggibile la zona centrale dove inserirò il testo.

Non aggiungere persone, edifici, automobili o oggetti nuovi. Non inserire fulmini, temporali drammatici, atmosfera horror, testo, loghi, musica, tagli o deformazioni. Evita movimenti rapidi e qualsiasi effetto chiaramente artificiale.

L’atmosfera deve essere contemplativa, intima e credibile, come una vera scena cinematografica. Durata: 6–8 secondi. Il movimento deve accompagnare la poesia senza distrarre dalle parole.
```

Quando Meta AI restituisce il video, aggiungi il testo soltanto dopo con Pou’em Studio. Non chiedere a Meta AI di generare anche le parole: è meglio mantenere separati sfondo e tipografia.
