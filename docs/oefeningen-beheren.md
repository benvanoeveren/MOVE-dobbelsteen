# Oefeningen beheren

Alle standaardoefeningen staan in `src/js/data/exercises.js`. Eigen oefeningen die gebruikers in de app toevoegen staan alleen in hun eigen browser en komen hier niet terecht.

## Een oefening toevoegen

Kopieer een bestaande regel en pas de velden aan:

```js
{ id: 'armcirkels', title: 'Armcirkels', category: 'Bovenlichaam', type: 'time', modes: ['kantoor', 'thuis'],
  desc: 'Strek je armen zijwaarts en draai kleine cirkels. Wissel halverwege van richting.' },
```

| Veld | Betekenis |
|---|---|
| `id` | Vaste, unieke sleutel. Nooit wijzigen of hergebruiken: gebruikers bewaren hun selectie op basis van deze id. |
| `category` | Bepaalt ook icoon en kleur. Nieuwe categorie? Voeg hem toe aan `CATEGORIES` én `CATEGORY_META`, en teken zo nodig een icoon in de sprite in `index.html`. |
| `type` | `reps`: ogen = herhalingen. `time`: ogen × 10 seconden. |
| `perSide` | `true` als het aantal per kant of per been geldt. |
| `modes` | `kantoor`, `thuis` of allebei. |
| `defaultOff` | Modi waarin de oefening standaard uit staat. |
| `desc` | Uitleg in één tot drie zinnen, **zonder vaste aantallen of tijden**. Bij tijdsoefeningen voor twee kanten: "Wissel halverwege". |

Draai daarna `node tools/check-exercises.js` en `python3 tools/build.py`.

## Criteria

**Op kantoor:** staand of zittend, geen vloercontact, geen springen, weinig zweet, geen materiaal behalve bureau, muur of stoel. Stoelen met wieltjes niet gebruiken om op te steunen.

**Thuis:** alles uit kantoor, plus vloer- en bodyweight-oefeningen. Geef bij zwaardere oefeningen een lichtere variant.

**Voor beide:** uit te voeren in 10 tot 60 seconden of 1 tot 6 herhalingen (bij ×1), veilig zonder begeleiding, en met een uitleg die zegt wat je doet en waar je op let.

## Inhoudelijke controle

Laat nieuwe of gewijzigde oefeningen vóór publicatie nakijken door een fysiotherapeut of bewegingswetenschapper uit het netwerk. Noteer in `CHANGELOG.md` wie het heeft gecontroleerd en wanneer.
