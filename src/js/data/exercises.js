/**
 * MOVE-hub Beweegdobbelsteen – oefeningenbibliotheek
 * ---------------------------------------------------
 * Dit is het enige bestand dat je hoeft aan te passen om oefeningen toe te
 * voegen, te wijzigen of te verwijderen. Zie docs/oefeningen-beheren.md.
 *
 * Velden per oefening:
 *   id          unieke, vaste sleutel (kleine letters, koppeltekens). Nooit hergebruiken.
 *   title       naam zoals de gebruiker hem ziet
 *   category    een van MOVEHUB.CATEGORIES (bepaalt ook icoon en kleur)
 *   type        'reps' (ogen = herhalingen) of 'time' (ogen × 10 seconden)
 *   perSide     true als het aantal per kant/been geldt (alleen bij 'reps')
 *   modes       ['kantoor', 'thuis'] — waar de oefening geschikt is
 *   defaultOff  modi waarin de oefening standaard uit staat (optioneel)
 *   desc        korte, veilige uitleg ZONDER vaste aantallen of tijden:
 *               het aantal komt van de dobbelsteen.
 */
window.MOVEHUB = window.MOVEHUB || {};

MOVEHUB.MODES = {
  kantoor: { label: 'Op kantoor', icon: 'building', hint: 'Zonder vloer, zweet of springen' },
  thuis:   { label: 'Thuis',      icon: 'home',     hint: 'Volledige bodyweight-oefeningen' }
};

MOVEHUB.CATEGORIES = [
  'Bovenlichaam',
  'Benen & billen',
  'Romp & core',
  'Cardio',
  'Mobiliteit & houding',
  'Ogen & ontspanning'
];

/* Icoon (id in de SVG-sprite in index.html) en kleurtoon per categorie. */
MOVEHUB.CATEGORY_META = {
  'Bovenlichaam':         { icon: 'dumbbell',  tone: 'blue' },
  'Benen & billen':       { icon: 'footprints', tone: 'green' },
  'Romp & core':          { icon: 'target',    tone: 'navy' },
  'Cardio':               { icon: 'heart',     tone: 'coral' },
  'Mobiliteit & houding': { icon: 'refresh',   tone: 'aqua' },
  'Ogen & ontspanning':   { icon: 'eye',       tone: 'lime' }
};

MOVEHUB.EXERCISES = [
  /* ---------- Bovenlichaam ---------- */
  { id: 'bureau-pushups', title: 'Bureau-push-ups', category: 'Bovenlichaam', type: 'reps', modes: ['kantoor', 'thuis'],
    desc: 'Handen op schouderbreedte op de rand van een stevig bureau (thuis: aanrecht of tafel). Zet je voeten naar achteren, houd je lichaam in één lijn en duw jezelf weer rustig omhoog.' },
  { id: 'pushups', title: 'Push-ups', category: 'Bovenlichaam', type: 'reps', modes: ['thuis'],
    desc: 'Handen iets breder dan je schouders, lichaam in één lijn. Zak gecontroleerd tot je borst bijna de vloer raakt en duw terug. Lichter: steun op je knieën.' },
  { id: 'tricep-dips', title: 'Triceps-dips', category: 'Bovenlichaam', type: 'reps', modes: ['thuis'],
    desc: 'Handen op de rand van een stevige stoel of bank die niet kan wegschuiven (zet hem tegen de muur). Schuif je heupen voor de zitting en zak gecontroleerd door je ellebogen.' },
  { id: 'schouderbladknijpers', title: 'Schouderbladen naar elkaar trekken', category: 'Bovenlichaam', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Ellebogen 90 graden gebogen naast je lichaam. Trek je schouderbladen rustig naar elkaar toe, houd telkens twee tellen vast en ontspan.' },
  { id: 'muurengel', title: 'Muurschuivers (wall slides)', category: 'Bovenlichaam', type: 'reps', modes: ['kantoor', 'thuis'],
    desc: 'Sta met rug en achterhoofd tegen de muur, armen in een U-vorm tegen de muur. Schuif je armen langzaam omhoog en weer terug zonder je onderrug hol te trekken.' },
  { id: 'schouderrollen', title: 'Schouderrollen', category: 'Bovenlichaam', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Draai je schouders in grote, rustige cirkels. Eerste helft naar achteren, tweede helft naar voren.' },

  /* ---------- Benen & billen ---------- */
  { id: 'stoel-squats', title: 'Stoel-squats', category: 'Benen & billen', type: 'reps', modes: ['kantoor', 'thuis'],
    desc: 'Sta voor je stoel, voeten op heupbreedte. Zak met je billen naar achteren tot je de zitting licht aantikt, zonder te gaan zitten, en kom krachtig omhoog.' },
  { id: 'kuitheffingen', title: 'Kuitheffingen', category: 'Benen & billen', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Houd je licht vast aan je bureau of een muur. Kom steeds langzaam op je tenen, houd bovenin één tel vast en zak gecontroleerd terug.' },
  { id: 'achterwaartse-uitvalspas', title: 'Achterwaartse uitvalspas', category: 'Benen & billen', type: 'reps', perSide: true, modes: ['kantoor', 'thuis'],
    desc: 'Stap met één been een grote pas naar achteren en zak tot beide knieën ongeveer haaks staan. Duw terug naar de start. Het aantal geldt per been.' },
  { id: 'muurzit', title: 'Muurzit', category: 'Benen & billen', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Rug plat tegen de muur, schuif omlaag tot je knieën ongeveer haaks staan, alsof je op een onzichtbare stoel zit. Te zwaar? Zak minder diep.' },
  { id: 'zijwaartse-beenheffing', title: 'Zijwaartse beenheffing', category: 'Benen & billen', type: 'reps', perSide: true, modes: ['kantoor', 'thuis'],
    desc: 'Houd je vast aan je bureau. Til één gestrekt been zijwaarts op zonder je romp te laten kantelen en laat het langzaam zakken. Het aantal geldt per been.' },
  { id: 'heupscharnier', title: 'Staande heupbuiging (good morning)', category: 'Benen & billen', type: 'reps', modes: ['kantoor', 'thuis'],
    desc: 'Handen in je zij, knieën licht gebogen. Duw je heupen naar achteren met een rechte rug tot je bovenlichaam schuin naar voren staat, en kom omhoog door je billen aan te spannen.' },
  { id: 'bilbrug', title: 'Heupbrug (glute bridge)', category: 'Benen & billen', type: 'reps', modes: ['thuis'],
    desc: 'Lig op je rug, knieën gebogen, voeten plat. Duw je heupen omhoog tot schouders, heupen en knieën op één lijn liggen en zak rustig terug.' },
  { id: 'zittende-beenstrekker', title: 'Zittend been strekken', category: 'Benen & billen', type: 'reps', perSide: true, modes: ['kantoor', 'thuis'],
    desc: 'Zit rechtop. Strek één been horizontaal voor je uit, span je bovenbeen twee tellen aan en zet het weer neer. Het aantal geldt per been.' },
  { id: 'balans-een-been', title: 'Balans op één been', category: 'Benen & billen', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Sta op één been met een licht gebogen knie, bureau of muur binnen handbereik. Wissel halverwege van been.' },

  /* ---------- Romp & core ---------- */
  { id: 'muurplank', title: 'Muurplank', category: 'Romp & core', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Zet je onderarmen op schouderhoogte tegen de muur en stap met je voeten naar achteren. Houd je lichaam in één rechte lijn, span buik en billen aan en adem rustig door.' },
  { id: 'staande-kruislingse-knie-elleboog', title: 'Staande kruislingse knie-elleboog', category: 'Romp & core', type: 'reps', perSide: true, modes: ['kantoor', 'thuis'],
    desc: 'Plaats je handen losjes achter je hoofd. Trek één knie omhoog richting je tegenovergestelde elleboog, draai je bovenlichaam licht mee en zet weer neer. Het aantal geldt per kant.' },
  { id: 'zittende-knieheffen', title: 'Zittend knieën optrekken', category: 'Romp & core', type: 'reps', modes: ['thuis'],
    desc: 'Zit op het voorste deel van een stevige stoel zonder wieltjes, handen naast je op de zitting. Leun iets achterover, trek je knieën naar je borst en strek ze weer.' },
  { id: 'plank', title: 'Plank', category: 'Romp & core', type: 'time', modes: ['thuis'],
    desc: 'Onderarmen onder je schouders, lichaam in één lijn van hoofd tot hielen. Span buik en billen aan en adem door. Lichter: op je knieën.' },
  { id: 'zijplank', title: 'Zijplank', category: 'Romp & core', type: 'time', modes: ['thuis'],
    desc: 'Lig op je zij op één onderarm, elleboog onder je schouder. Til je heupen op tot een rechte lijn. Wissel halverwege van kant. Lichter: met gebogen knieën.' },
  { id: 'dead-bug', title: 'Dead bug', category: 'Romp & core', type: 'reps', perSide: true, modes: ['thuis'],
    desc: 'Op je rug, armen naar het plafond, knieën haaks boven je heupen. Strek tegelijk één arm en het andere been uit terwijl je onderrug op de vloer blijft. Het aantal geldt per kant.' },
  { id: 'bird-dog', title: 'Bird dog', category: 'Romp & core', type: 'reps', perSide: true, modes: ['thuis'],
    desc: 'Op handen en knieën. Strek één arm naar voren en het andere been naar achteren, houd je rug stil en kom terug. Het aantal geldt per kant.' },
  { id: 'superman', title: 'Superman', category: 'Romp & core', type: 'reps', modes: ['thuis'],
    desc: 'Lig op je buik, armen gestrekt voor je. Til armen, borst en benen een paar centimeter op, houd kort vast en zak rustig.' },

  /* ---------- Cardio ---------- */
  { id: 'zijwaarts-stappen', title: 'Zijwaarts stappen (step-touches)', category: 'Cardio', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Stap in een vlot ritme om en om zijwaarts uit, tik met je andere voet aan en zwaai je armen actief mee.' },
  { id: 'boksstoten', title: 'Boksstoten in de lucht', category: 'Cardio', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Sta stevig met licht gebogen knieën en stoot afwisselend links en rechts recht vooruit in een vlot tempo.' },
  { id: 'traplopen', title: 'Traplopen', category: 'Cardio', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Loop een trap rustig op en af, met een hand bij de leuning. Geen trap in de buurt? Marcheer op de plaats.' },
  { id: 'knieheffen', title: 'Knieheffen op de plaats', category: 'Cardio', type: 'time', modes: ['thuis'],
    desc: 'Marcheer stevig op de plaats en til je knieën afwisselend richting heuphoogte. Beweeg je armen actief mee.' },
  { id: 'jumping-jacks', title: 'Jumping jacks', category: 'Cardio', type: 'time', modes: ['thuis'],
    desc: 'Spring je benen uit elkaar en zwaai je armen boven je hoofd, en spring terug. Minder impact: stap om en om zijwaarts uit.' },
  { id: 'mountain-climbers', title: 'Mountain climbers', category: 'Cardio', type: 'time', modes: ['thuis'],
    desc: 'Start in opdrukhouding. Breng afwisselend je knieën richting je borst in een rustig tot stevig tempo, heupen laag.' },
  { id: 'burpees', title: 'Burpees', category: 'Cardio', type: 'reps', modes: ['thuis'],
    desc: 'Squat, handen op de vloer, stap of spring naar achteren in opdrukhouding, kom terug en sta op (eventueel met een sprongetje). Lichter: zonder sprong.' },
  { id: 'schaatssprong', title: 'Schaatssprongen', category: 'Cardio', type: 'time', modes: ['thuis'],
    desc: 'Spring of stap zijwaarts van het ene op het andere been, zoals een schaatser, en zwaai je armen mee. Land zacht met een licht gebogen knie.' },

  /* ---------- Mobiliteit & houding ---------- */
  { id: 'kin-intrekken', title: 'Kin intrekken', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Kijk recht vooruit en schuif je kin steeds rustig horizontaal naar achteren (een dubbele kin). Houd telkens drie tellen vast en ontspan.' },
  { id: 'nekstretch', title: 'Nek rekken', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Kantel je oor rustig richting je schouder en houd de andere schouder laag. Wissel halverwege voorzichtig van kant.' },
  { id: 'borstopener', title: 'Borstopener', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Vingers achter je rug in elkaar, schouderbladen naar elkaar toe en borst open. Blijf rustig doorademen.' },
  { id: 'borststretch-muur', title: 'Borst rekken bij muur of deurpost', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Plaats één onderarm gebogen tegen een muur of deurpost en draai je bovenlichaam rustig van je arm weg tot je rek voelt op je borst. Wissel halverwege van kant.' },
  { id: 'rugdraai', title: 'Zittende rugdraai', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Zit rechtop, pak de rugleuning vast en draai je bovenlichaam rustig mee. Wissel halverwege van kant.' },
  { id: 'cat-cow-stoel', title: 'Bolle-holle rug op de stoel', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Handen op je knieën. Adem in en maak je rug rustig hol met je borst naar voren. Adem uit en maak je rug bol met je kin naar je borst. Wissel dit kalm af.' },
  { id: 'rompstretch', title: 'Zijwaartse flankrek', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Strek één arm omhoog en buig rustig naar de andere kant tot je een rek in je flank voelt. Wissel halverwege.' },
  { id: 'heupbuigerstretch', title: 'Heupbuiger rekken', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Zet een kleine pas naar voren, kantel je bekken iets naar achteren en span je bil van het achterste been aan tot je rek voelt aan de voorkant van je heup. Wissel halverwege.' },
  { id: 'pols-vingerstretch', title: 'Polsen en vingers rekken', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Strek één arm voor je uit, handpalm naar voren. Trek je vingers met je andere hand zacht naar je toe. Wissel halverwege van arm.' },
  { id: 'enkelcirkels', title: 'Enkelcirkels', category: 'Mobiliteit & houding', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Til één voet iets op en draai rustige rondjes met je enkel, beide richtingen. Wissel halverwege van voet.' },
  { id: 'inchworm', title: 'Inchworm', category: 'Mobiliteit & houding', type: 'reps', modes: ['thuis'],
    desc: 'Buig voorover, zet je handen op de vloer en loop met je handen naar voren tot opdrukhouding. Loop terug en kom omhoog. Knieën mogen buigen.' },
  { id: 'kindhouding', title: 'Kindhouding', category: 'Mobiliteit & houding', type: 'time', modes: ['thuis'],
    desc: 'Kniel, zak met je billen naar je hielen en strek je armen voor je uit op de vloer. Adem rustig naar je onderrug.' },

  /* ---------- Ogen & ontspanning ---------- */
  { id: 'oogpauze', title: 'Oogpauze (ver weg kijken)', category: 'Ogen & ontspanning', type: 'time', modes: ['kantoor', 'thuis'], defaultOff: ['thuis'],
    desc: 'Kijk weg van je scherm naar een punt minstens 6 meter verderop, bijvoorbeeld door het raam, en knipper rustig.' },
  { id: 'buikademhaling', title: 'Buikademhaling', category: 'Ogen & ontspanning', type: 'time', modes: ['kantoor', 'thuis'],
    desc: 'Leg een hand op je buik. Adem rustig in door je neus en adem langzaam en langer uit.' },
  { id: 'palming', title: 'Ogen afdekken met handpalmen', category: 'Ogen & ontspanning', type: 'time', modes: ['kantoor', 'thuis'], defaultOff: ['thuis'],
    desc: 'Wrijf je handpalmen warm en leg je holle handen zonder druk over je gesloten ogen.' },
  { id: 'kaak-ontspannen', title: 'Kaak en gezicht ontspannen', category: 'Ogen & ontspanning', type: 'time', modes: ['kantoor', 'thuis'], defaultOff: ['thuis'],
    desc: 'Laat je onderkaak los zodat je kiezen elkaar niet raken, ontspan je tong en voorhoofd. Frons kort en laat weer helemaal los.' },
  { id: 'schouders-optrekken-loslaten', title: 'Schouders optrekken en loslaten', category: 'Ogen & ontspanning', type: 'reps', modes: ['kantoor', 'thuis'],
    desc: 'Trek je schouders op richting je oren terwijl je inademt, houd heel even vast en laat ze met een diepe zucht helemaal zakken.' },
  { id: 'water-loopje', title: 'Waterloopje', category: 'Ogen & ontspanning', type: 'time', modes: ['kantoor', 'thuis'], defaultOff: ['thuis'],
    desc: 'Sta op, loop een rondje en vul onderweg je waterglas of fles.' }
];
