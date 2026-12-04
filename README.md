# MOVE-hub Beweegdobbelsteen

Een kleine webapp om even te bewegen op kantoor of thuis. Je tikt op de dobbelsteen: die bepaalt het **aantal** en de app trekt los daarvan een **oefening** uit de oefeningen die je hebt aangezet.

- Herhalingsoefening: aantal ogen = aantal herhalingen (instelbaar: ×1, ×2, ×3 of ×5).
- Tijdsoefening: aantal ogen × 10 seconden (instelbaar: 5, 10, 15 of 20 per oog).
- Tijdsoefening: na 3-2-1 start de timer automatisch (uit te zetten met een schakelaar).
- Elke gegooide oefening komt direct in het trackrecord (verwijderen kan). Binnen 8 seconden opnieuw tikken zonder te beginnen telt als overslaan.
- Delen: een deelkaart (PNG, 1080 × 1350) met de totalen van vandaag en het webadres van de app. Op de telefoon via het deelmenu (WhatsApp, Teams, mail); verder afbeelding opslaan of tekst kopiëren.
- Webadres van de app: `src/js/config.js` (`appUrl`). Leeg = het adres van de pagina zelf, wat op GitHub Pages automatisch klopt.
- Bij openen: popup "Hoeveel oefeningen ga je doen?" (standaard 3). De teller staat rechtsboven in de speelkaart; doel gehaald, dan volgt "Zullen we er nog 2 doen?".
- Uitklapblok "Nieuwe gewoonte?" met vier tips en toelichting.
- Over MOVE-hub en Instellingen openen als popup.
- Iconen: eigen lijn-iconen als SVG-sprite bovenin `index.html`; categorie bepaalt icoon en kleur (`CATEGORY_META` in `exercises.js`).
- Twee modi: **Op kantoor** (geen vloer, zweet of springen) en **Thuis** (volledige bodyweight).
- Per modus kies je welke oefeningen meedoen, en je kunt eigen oefeningen toevoegen.
- Keuzes worden alleen in de browser van de gebruiker bewaard (localStorage). Er wordt niets verstuurd.

## Mappenstructuur

```
move-hub-beweegdobbelsteen/
├── index.html                 Ontwikkelversie: opent de losse bestanden hieronder
├── README.md                  Dit bestand
├── CHANGELOG.md               Wat er per versie veranderde
├── assets/
│   └── logo/                  MOVE-hub logo (SVG, lettertypen ingebed)
├── src/
│   ├── css/
│   │   ├── tokens.css         Huisstijl: kleuren, lettertypen, afrondingen (alleen hier aanpassen)
│   │   └── app.css            Opmaak van de componenten
│   └── js/
│       ├── data/
│       │   └── exercises.js   Oefeningenbibliotheek, modi en categorieën (inhoud)
│       ├── config.js          Instellingen per publicatie (webadres van de app)
│       ├── storage.js         Opslaan van voorkeuren in de browser
│       ├── audio.js           Geluidseffecten (Web Audio, geen bestanden)
│       ├── sharecard.js       Deelkaart als afbeelding (canvas)
│       └── app.js             Logica: dobbelsteen, trekking, aftellen, timer, selectie
├── tools/
│   ├── check-exercises.js     Controle van de oefeningen (node)
│   └── build.py               Bouwt één zelfstandig HTML-bestand (python)
├── docs/
│   └── oefeningen-beheren.md  Werkwijze voor inhoud en inhoudelijke controle
└── dist/
    └── move-hub-beweegdobbelsteen.html   Het bestand om te delen of te publiceren
```

Waarom zo:
- **Inhoud, stijl en logica zijn gescheiden.** Een fysiotherapeut of bewegingswetenschapper kan oefeningen aanpassen in `exercises.js` zonder de code te raken; de huisstijl staat op één plek in `tokens.css`.
- **Geen frameworks en geen afhankelijkheden.** De app draait in elke moderne browser en kan jaren mee zonder updates van externe pakketten.
- **Eén bestand om te verspreiden.** `dist/` bevat alles inline, zodat je het via Teams, intranet of de website deelt. Werkt ook offline (dan met Arial in plaats van Plus Jakarta Sans).

## Werken aan de app

1. Open `index.html` in Chrome of Edge en pas bestanden in `src/` aan. Ververs de pagina om het resultaat te zien.
2. Controleer de oefeningen: `node tools/check-exercises.js`
3. Bouw het deelbare bestand: `python3 tools/build.py`
4. Noteer de wijziging in `CHANGELOG.md` en verhoog het versienummer.

## Publiceren op GitHub Pages

1. Zet `dist/move-hub-beweegdobbelsteen.html` als `index.html` in de map die GitHub Pages publiceert (bijvoorbeeld `docs/` of een `gh-pages`-branch), of laat een GitHub Action `python3 tools/build.py` draaien en `dist/` publiceren.
2. Het deelmenu en kopiëren werken alleen via https; GitHub Pages levert dat standaard.
3. Komt de app op een eigen domein (bijvoorbeeld move-hub.nl/beweegdobbelsteen), vul dat adres dan in bij `appUrl` in `src/js/config.js` en bouw opnieuw.

## Opslag en privacy

De app slaat alleen op: gekozen modus, geluid aan/uit, instellingen per oog, eigen oefeningen en welke oefeningen uit staan. Sleutel: `movehub_beweegdobbelsteen_v1`. Wijzig je de opslagstructuur op een manier die niet terugwerkt, verhoog dan `STORAGE_VERSION` in `src/js/storage.js`.

## Lettertypen en logo

De app gebruikt Plus Jakarta Sans voor alle tekst (Google Fonts, SIL Open Font License), met Arial als terugval. Wisselen kan in `src/css/tokens.css` en de fontlink in `index.html`. Let op: de huisstijl schrijft Outfit (koppen) en Bitter (lopende tekst) voor; de keuze voor de app moet nog in de kleurgids worden vastgelegd. Het logo bevat zijn eigen lettertypen (Montserrat, Figtree). Het beeldmerk zegt nu "MOVE"; een woordmerk "MOVE-hub" moet nog worden afgestemd met de eigenaar van het logo.
