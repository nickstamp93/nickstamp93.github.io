import { flags } from './flags';
import type { Lang, Text } from './projects';

export const email = 'nickdevarmy@gmail.com';

/** Joins a language to a path: the English site lives at the root, the Greek one under /el/. */
export const path = (lang: Lang, to = '') => (lang === 'el' ? `/el/${to}` : `/${to}`);

const en = {
  title: 'Nick Stampoulis, Android and multiplatform engineer',
  description: 'Nick Stampoulis is a senior Android engineer in Thessaloniki, Greece. His own TV, lottery and everyday-Greece apps have passed 850,000 installs on Google Play.',
  intro: 'I’m Nick, a senior Android engineer in Thessaloniki. My own apps have passed 850,000 installs on Google Play.',
  seeProjects: 'See the projects', emailMe: 'Email me',
  nudgeMouse: 'Go on, pull a thread.', nudgeThumb: 'Go on, tap a thread.',
  sound: 'Sound', noSpiders: 'No spiders', nav: { stories: 'Work', about: 'About', bugs: flags.nightShift ? 'Play' : 'Bugs', contact: 'Contact' },
  webTitle: '16 projects, 5 threads',
  webHelp: ['Open a drop to see what is inside, or ', 'read them as a list', '.'],
  close: 'Close', sameThread: 'On the same thread', readStory: 'Read the story',
  storiesTitle: 'Five worth a closer look', moreTitle: 'And eleven more on the web',
  liveFuel: 'average for a litre of unleaded in Greece today', liveKino: 'the latest draw',
  silksTitle: 'A spider makes seven kinds of silk',
  silksIntro: 'Each one does a different job, and no web holds with only one of them. Here are mine. They’re under tension, so pluck them.',
  pathTitle: 'How the thread got here',
  bugsTitle: 'Every web catches bugs',
  bugsIntro: 'Five kinds get into my code, and they get into this site too. When one lands on the web at the top of the page, click it and she’ll deal with it. Catch all five and something happens to her.' + (flags.nightShift ? ' Or take the night shift and catch them by the dozen.' : ''),
  startShift: 'Start the night shift', caughtOf: 'caught', notCaught: 'Not caught yet',
  allTitle: 'All five caught, and she’s turned green.', allLink: 'See how it’s spun',
  guestsTitle: 'Leave a bug. I’ll catch it.',
  guestsIntro: 'Pick one and let it go. Everyone who visits shares this web, so your bug stays here for the next person, with no name attached.',
  guestsNone: 'No one has left a bug yet.', guestsOne: '1 bug left here so far, and caught.', guestsMany: '{n} bugs left here so far, all caught.',
  guestsDone: 'Got it. That one’s yours.', guestsOffline: 'The shared web can’t be reached right now. I’ll add yours when it’s back.',
  contactTitle: 'Got something that needs weaving?', elsewhere: 'Elsewhere',
  climb: 'Back to the top', skip: 'Skip to the projects',
  story: { problem: 'The knot', built: 'What I built', result: 'Where it stands', next: 'Next story', back: 'Back to the web', madeWith: 'Made with' },
  notFoundTitle: 'This thread leads nowhere', notFoundText: 'The page you followed has snapped off, or was never spun.', notFoundLink: 'Go back to the web',
  game: {
    title: 'Night shift', ready: 'Sixty seconds. Drag to spin a thread, and she’ll collect whatever flies into it. Silk runs out, but every catch gives some back.',
    keys: 'On a keyboard: arrow keys to aim, space to start and finish a thread.',
    start: 'Start', again: 'Play again', leave: 'Leave', silk: 'Silk', time: 'Time', score: 'Score', best: 'Best',
    over: 'Shift’s over', newBest: 'A new best.', share: 'Share the score card', saved: 'Score card saved.', caught: 'Caught',
    shareText: 'I caught {n} bugs on the night shift and scored {s}. Your turn:', combo: 'in a row', none: 'Nothing in the web tonight. The bugs got to production.',
  },
  behindSilk: {
    lockedTitle: 'Not yet', lockedText: 'This room opens once you’ve caught all five kinds of bug.' + (flags.nightShift ? ' You can do it in one good night shift.' : ' They land on the web at the top of the front page.'),
    title: 'How it’s spun', intro: 'You caught all five, so here is the workshop. This is the same web and the same spider as on the front page, with the lid off. Change something and give it a pull.',
    tension: 'Tension', damping: 'Stillness', legs: 'Leg reach', spokes: 'Spokes', reset: 'Put it back',
    notes: [
      ['The web is a drum.', 'Every crossing point only knows how far it has moved and how far its neighbours have. That is enough for a pluck to travel outwards, bounce off the frame and fade.'],
      ['She has no walk cycle.', 'Each foot holds a real thread until her body has moved too far, then it lets go and finds another. The walk is what is left over.'],
      ['The drops are real lenses.', 'Each icon is bent pixel by pixel through a round drop: larger in the middle, squeezed at the rim.'],
    ],
  },
};

const el: typeof en = {
  title: 'Νίκος Σταμπουλής, Android και multiplatform engineer',
  description: 'Ο Νίκος Σταμπουλής είναι senior Android engineer στη Θεσσαλονίκη. Οι δικές του εφαρμογές έχουν ξεπεράσει τις 850.000 εγκαταστάσεις στο Google Play.',
  intro: 'Είμαι ο Νίκος, senior Android engineer στη Θεσσαλονίκη. Οι δικές μου εφαρμογές έχουν ξεπεράσει τις 850.000 εγκαταστάσεις στο Google Play.',
  seeProjects: 'Δες τα έργα', emailMe: 'Στείλε μου email',
  nudgeMouse: 'Έλα, τράβα μια κλωστή.', nudgeThumb: 'Έλα, άγγιξε μια κλωστή.',
  sound: 'Ήχος', noSpiders: 'Χωρίς αράχνες', nav: { stories: 'Έργα', about: 'Για μένα', bugs: flags.nightShift ? 'Παίξε' : 'Έντομα', contact: 'Επικοινωνία' },
  webTitle: '16 έργα, 5 κλωστές',
  webHelp: ['Άνοιξε μια σταγόνα για να δεις τι έχει μέσα, ή ', 'διάβασέ τα σε λίστα', '.'],
  close: 'Κλείσιμο', sameThread: 'Στην ίδια κλωστή', readStory: 'Διάβασε την ιστορία',
  storiesTitle: 'Πέντε που αξίζουν μια πιο κοντινή ματιά', moreTitle: 'Και άλλα έντεκα στον ιστό',
  liveFuel: 'μέση τιμή για ένα λίτρο αμόλυβδης στην Ελλάδα σήμερα', liveKino: 'η τελευταία κλήρωση',
  silksTitle: 'Η αράχνη φτιάχνει επτά είδη μεταξιού',
  silksIntro: 'Το καθένα κάνει άλλη δουλειά, και κανένας ιστός δεν κρατά μόνο με ένα. Αυτά είναι τα δικά μου. Είναι τεντωμένα, οπότε παίξε τα.',
  pathTitle: 'Πώς έφτασε η κλωστή ως εδώ',
  bugsTitle: 'Κάθε ιστός πιάνει έντομα',
  bugsIntro: 'Πέντε είδη bugs μπαίνουν στον κώδικά μου, και μπαίνουν και σε αυτό το site. Όταν κάποιο κολλήσει στον ιστό στην αρχή της σελίδας, πάτησέ το και θα το αναλάβει εκείνη. Πιάσε και τα πέντε και κάτι θα της συμβεί.' + (flags.nightShift ? ' Ή πιάσε νυχτερινή βάρδια και μάζεψέ τα με τη ντουζίνα.' : ''),
  startShift: 'Ξεκίνα τη νυχτερινή βάρδια', caughtOf: 'πιασμένα', notCaught: 'Δεν πιάστηκε ακόμη',
  allTitle: 'Τα έπιασες και τα πέντε, κι εκείνη έγινε πράσινη.', allLink: 'Δες πώς υφαίνεται',
  guestsTitle: 'Άσε ένα bug. Θα το πιάσω.',
  guestsIntro: 'Διάλεξε ένα και άφησέ το να φύγει. Ο ιστός είναι κοινός για όλους όσοι περνούν, οπότε το δικό σου μένει εδώ για τον επόμενο, χωρίς όνομα.',
  guestsNone: 'Κανείς δεν έχει αφήσει bug ακόμη.', guestsOne: '1 bug ως τώρα, και πιάστηκε.', guestsMany: '{n} bugs ως τώρα, όλα πιασμένα.',
  guestsDone: 'Το έπιασα. Αυτό είναι δικό σου.', guestsOffline: 'Ο κοινός ιστός δεν απαντά αυτή τη στιγμή. Θα προσθέσω το δικό σου μόλις επανέλθει.',
  contactTitle: 'Έχεις κάτι που θέλει ύφανση;', elsewhere: 'Αλλού',
  climb: 'Πίσω στην κορυφή', skip: 'Μετάβαση στα έργα',
  story: { problem: 'Ο κόμπος', built: 'Τι έφτιαξα', result: 'Πού βρίσκεται', next: 'Επόμενη ιστορία', back: 'Πίσω στον ιστό', madeWith: 'Φτιαγμένο με' },
  notFoundTitle: 'Αυτή η κλωστή δεν βγάζει πουθενά', notFoundText: 'Η σελίδα που ακολούθησες κόπηκε, ή δεν υφάνθηκε ποτέ.', notFoundLink: 'Γύρνα στον ιστό',
  game: {
    title: 'Νυχτερινή βάρδια', ready: 'Εξήντα δευτερόλεπτα. Σύρε για να υφάνεις μια κλωστή, και θα μαζεύει ό,τι πέφτει πάνω της. Το μετάξι τελειώνει, αλλά κάθε έντομο σου δίνει λίγο πίσω.',
    keys: 'Με πληκτρολόγιο: βελάκια για στόχευση, κενό για αρχή και τέλος της κλωστής.',
    start: 'Ξεκίνα', again: 'Παίξε ξανά', leave: 'Έξοδος', silk: 'Μετάξι', time: 'Χρόνος', score: 'Σκορ', best: 'Ρεκόρ',
    over: 'Τέλος βάρδιας', newBest: 'Νέο ρεκόρ.', share: 'Μοιράσου το σκορ', saved: 'Η κάρτα αποθηκεύτηκε.', caught: 'Πιάστηκαν',
    shareText: 'Έπιασα {n} bugs στη νυχτερινή βάρδια και έκανα {s}. Σειρά σου:', combo: 'στη σειρά', none: 'Άδειος ο ιστός απόψε. Τα bugs πέρασαν στην παραγωγή.',
  },
  behindSilk: {
    lockedTitle: 'Όχι ακόμη', lockedText: 'Αυτό το δωμάτιο ανοίγει όταν πιάσεις και τα πέντε είδη.' + (flags.nightShift ? ' Γίνεται σε μία καλή νυχτερινή βάρδια.' : ' Κολλάνε στον ιστό, στην αρχή της αρχικής σελίδας.'),
    title: 'Πώς υφαίνεται', intro: 'Τα έπιασες και τα πέντε, οπότε να το εργαστήριο. Ο ίδιος ιστός και η ίδια αράχνη με την αρχική σελίδα, χωρίς το καπάκι. Άλλαξε κάτι και τράβα.',
    tension: 'Τάση', damping: 'Ηρεμία', legs: 'Άνοιγμα ποδιών', spokes: 'Ακτίνες', reset: 'Όπως πριν',
    notes: [
      ['Ο ιστός είναι τύμπανο.', 'Κάθε διασταύρωση ξέρει μόνο πόσο έχει μετακινηθεί η ίδια και πόσο οι γειτονικές της. Αυτό αρκεί για να ταξιδέψει ένα τράβηγμα προς τα έξω, να χτυπήσει στο πλαίσιο και να σβήσει.'],
      ['Το περπάτημά της δεν είναι έτοιμο.', 'Κάθε πόδι κρατά μια πραγματική κλωστή ώσπου να απομακρυνθεί πολύ το σώμα, και τότε την αφήνει και βρίσκει άλλη. Το περπάτημα είναι ό,τι περισσεύει.'],
      ['Οι σταγόνες είναι αληθινοί φακοί.', 'Κάθε εικονίδιο λυγίζει pixel προς pixel μέσα σε μια στρογγυλή σταγόνα: μεγαλύτερο στη μέση, στριμωγμένο στην άκρη.'],
    ],
  },
};

export const copy: Record<Lang, typeof en> = { en, el };

export type SilkKind = 'drag' | 'spiral' | 'scaffold' | 'anchor' | 'glue' | 'wrap' | 'egg';
export const silks: { kind: SilkKind; silk: Text; skill: Text; text: Text }[] = [
  { kind: 'drag', silk: { en: 'The dragline', el: 'Το νήμα ασφαλείας' }, skill: { en: 'Kotlin and Android', el: 'Kotlin και Android' },
    text: { en: 'The line she never lets go of. Android since 2013, Kotlin every day.', el: 'Αυτό που δεν αφήνει ποτέ. Android από το 2013, Kotlin κάθε μέρα.' } },
  { kind: 'spiral', silk: { en: 'The spiral', el: 'Η σπείρα' }, skill: { en: 'Jetpack Compose', el: 'Jetpack Compose' },
    text: { en: 'Stretchy, and the part you actually touch. Interfaces and design systems.', el: 'Ελαστική, και το μόνο μέρος που αγγίζεις. Περιβάλλοντα και design systems.' } },
  { kind: 'scaffold', silk: { en: 'The scaffold', el: 'Η σκαλωσιά' }, skill: { en: 'Architecture', el: 'Αρχιτεκτονική' },
    text: { en: 'Laid first, so the rest has something to stand on. Modules, MVI, and tests that guard the edges.', el: 'Μπαίνει πρώτη, για να πατήσουν τα υπόλοιπα. Modules, MVI, και tests που φυλάνε τα όρια.' } },
  { kind: 'anchor', silk: { en: 'The anchor', el: 'Η άγκυρα' }, skill: { en: 'Kotlin Multiplatform', el: 'Kotlin Multiplatform' },
    text: { en: 'Sticks to any surface. One codebase on Android and iOS.', el: 'Κολλά σε κάθε επιφάνεια. Ένας κώδικας σε Android και iOS.' } },
  { kind: 'glue', silk: { en: 'The glue', el: 'Η κόλλα' }, skill: { en: 'Backends at the edge', el: 'Backend στο edge' },
    text: { en: 'Small drops that hold everything together. TypeScript on Cloudflare Workers.', el: 'Μικρές σταγόνες που τα κρατούν όλα μαζί. TypeScript σε Cloudflare Workers.' } },
  { kind: 'wrap', silk: { en: 'The wrapping', el: 'Το τύλιγμα' }, skill: { en: 'Shipping', el: 'Κυκλοφορία' },
    text: { en: 'Gets the catch home in one piece. Store releases, CI, remote configuration and push.', el: 'Φέρνει το θήραμα σπίτι ολόκληρο. Εκδόσεις στα stores, CI, απομακρυσμένες ρυθμίσεις και push.' } },
  { kind: 'egg', silk: { en: 'The egg case', el: 'Το κουκούλι' }, skill: { en: 'Web and experiments', el: 'Web και πειράματα' },
    text: { en: 'Where new things hatch. React, Next.js, and 3D in the browser.', el: 'Εκεί που εκκολάπτονται τα καινούρια. React, Next.js και 3D στον browser.' } },
];

export const steps: { when: Text; what: Text; where: Text }[] = [
  { when: { en: '2026 to now', el: '2026 ως σήμερα' }, what: { en: 'Senior Android Engineer', el: 'Senior Android Engineer' }, where: { en: 'Kaizen Gaming, Thessaloniki', el: 'Kaizen Gaming, Θεσσαλονίκη' } },
  { when: { en: '2023 to 2026', el: '2023 ως 2026' }, what: { en: 'Android Engineer', el: 'Android Engineer' }, where: { en: 'Kaizen Gaming, Thessaloniki', el: 'Kaizen Gaming, Θεσσαλονίκη' } },
  { when: { en: '2018 to 2023', el: '2018 ως 2023' }, what: { en: 'Android Developer', el: 'Android Developer' }, where: { en: 'Car.gr', el: 'Car.gr' } },
  { when: { en: '2013 to now', el: '2013 ως σήμερα' }, what: { en: 'My own apps', el: 'Οι δικές μου εφαρμογές' }, where: { en: 'Self-employed. Everything on this web started here.', el: 'Ελεύθερος επαγγελματίας. Όλα όσα βλέπεις στον ιστό ξεκίνησαν από εδώ.' } },
  { when: { en: '2011 to 2016', el: '2011 ως 2016' }, what: { en: 'Computer Science', el: 'Πληροφορική' }, where: { en: 'Aristotle University of Thessaloniki, and its basketball team', el: 'Αριστοτέλειο Πανεπιστήμιο Θεσσαλονίκης, και η ομάδα μπάσκετ του' } },
];

export type BugId = 'null' | 'offbyone' | 'race' | 'leak' | 'heisen';
export const bugs: { id: BugId; name: Text; text: Text; points: number }[] = [
  { id: 'null', points: 10, name: { en: 'Null pointer', el: 'Null pointer' }, text: { en: 'Flies in a straight line, into anything. The easy one.', el: 'Πετάει ευθεία, πάνω σε οτιδήποτε. Το εύκολο.' } },
  { id: 'offbyone', points: 20, name: { en: 'Off-by-one', el: 'Off-by-one' }, text: { en: 'Always lands just beside where you wanted. Try twice.', el: 'Πέφτει πάντα λίγο δίπλα από εκεί που ήθελες. Δοκίμασε δύο φορές.' } },
  { id: 'race', points: 40, name: { en: 'Race condition', el: 'Race condition' }, text: { en: 'Comes in twos. Catch both together or neither.', el: 'Έρχεται σε ζευγάρι. Ή πιάνεις και τα δύο μαζί, ή κανένα.' } },
  { id: 'leak', points: 30, name: { en: 'Memory leak', el: 'Memory leak' }, text: { en: 'Starts small and keeps growing. Leave it and it tears the web.', el: 'Ξεκινά μικρό και μεγαλώνει. Αν το αφήσεις, σκίζει τον ιστό.' } },
  { id: 'heisen', points: 50, name: { en: 'Heisenbug', el: 'Heisenbug' }, text: { en: 'Disappears as soon as you look closely.', el: 'Εξαφανίζεται μόλις το κοιτάξεις από κοντά.' } },
];
