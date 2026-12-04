# Changelog

## 1.4.0 – 4 december 2026
- Delen met een deelkaart als afbeelding (logo, totalen, doel, oefeningen, "Doe je mee?" met webadres).
- Popup met voorbeeld: delen via het deelmenu, afbeelding opslaan of tekst kopiëren.
- Webadres van de app instelbaar in `src/js/config.js`; standaard het adres van de pagina zelf.

## 1.3.0 – 4 december 2026
- Gedaan-knop vervallen: elke worp telt direct mee; snel opnieuw tikken (binnen 8 s, timer niet gestart) telt als overslaan.
- Aanmoediging bij het doel volgt na de laatste oefening (einde timer of volgende tik).
- Knop "Delen" bij het trackrecord: deelmenu van de telefoon, anders kopiëren.
- Oefeningenlijst bijgewerkt door projectteam: 49 oefeningen (kantoor 33, thuis 49).

## 1.2.0 – 4 december 2026
- Emoji's vervangen door lijn-iconen (SVG-sprite); oefeningen krijgen een icoon en kleur per categorie.
- Doel-popup bij openen (standaard 3), teller met voortgangsring in de speelkaart, aanmoediging bij het doel met "nog 2?".
- Uitklapblok "Nieuwe gewoonte?" met vier tips en toelichting (hover of tik).
- Instelling om de doel-popup uit te zetten.

## 1.1.0 – 4 december 2026
- Lettertype Plus Jakarta Sans voor alle tekst.
- Dobbelsteen en resultaat in één kaart; tikken op de dobbelsteen = gooien (geen aparte knoppen meer).
- Tijd of herhalingen afhankelijk van de oefening; timer start automatisch na 3-2-1 (schakelaar).
- Afvinken ("Gedaan") en een trackrecord met dagoverzicht en totalen; timer afgelopen = automatisch afgevinkt.
- Over MOVE-hub en Instellingen (incl. oefeningenselectie) als popup.

## 1.0.1 – 4 december 2026
- Lopende tekst van Bitter naar Outfit: één moderne sans-serif voor de hele app.

## 1.0.0 – 4 december 2026
- Naam en huisstijl: MOVE-hub (kleuren, Outfit/Bitter, logo), link naar www.move-hub.nl, sectie "Over MOVE-hub".
- Nieuwe spelregel: dobbelsteen bepaalt het aantal (ogen = herhalingen, of ogen × 10 seconden); de oefening wordt los getrokken.
- Aftellen 3-2-1 voordat de timer start; aparte knoppen "Andere oefening" en "Ander aantal".
- Twee modi: Op kantoor (29 oefeningen) en Thuis (43 oefeningen).
- Per modus oefeningen aan- en uitzetten, filter op categorie, eigen oefeningen toevoegen.
- Instelbaar: herhalingen per oog en seconden per oog.
- Oefeningen nagelopen: vaste aantallen uit de uitleg gehaald, stoeloefeningen veiliger gemaakt (geen steun op stoelen met wieltjes; triceps-dips alleen thuis), achterwaartse uitvalspas in plaats van voorwaartse.
- Projectopzet: bron in `src/`, controle en build in `tools/`, één deelbaar bestand in `dist/`.
- Inhoudelijke controle door vakexpert: nog te doen.

## 0.1 – eerdere versie
- "Kantoor Dobbelsteen": zes vaste oefeningen per zijde, Tailwind via CDN.
