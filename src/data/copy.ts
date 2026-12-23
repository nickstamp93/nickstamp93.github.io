import { flags } from './flags';
import type { Lang, Text } from './projects';

export const email = 'nickdevarmy@gmail.com';

/** Joins a language to a path: the English site lives at the root, the Greek one under /el/. */
export const path = (lang: Lang, to = '') => (lang === 'el' ? `/el/${to}` : `/${to}`);

const en = {
  title: 'Nick Stampoulis, Android and multiplatform engineer',
  description: 'Nick Stampoulis is a senior Android engineer. His own TV, lottery and everyday-Greece apps have over a million installs and around 400,000 active users.',
  intro: 'I’m Nick, a senior Android engineer. My own apps have over a million installs and around 400,000 active users.',
  seeProjects: 'See the projects', emailMe: 'Email me',
  nudgeMouse: 'Go on, pull a thread.', nudgeThumb: 'Go on, tap a thread.',
  sound: 'Sound', noSpiders: 'No spiders', nav: { stories: 'Work', about: 'About', contact: 'Contact' },
  webTitle: '16 projects, 5 threads',
  webHelp: ['Open a drop to see what is inside, or ', 'read them as a list', '.'],
  close: 'Close', sameThread: 'On the same thread', readStory: 'Read the story',
  storiesTitle: 'Six worth a closer look', moreTitle: 'And ten more on the web',
  silksTitle: 'What I build with',
  silksIntro: 'Seven threads hold my work together. Pluck one, or open an app to see it holding.', seenIn: 'See it in',
  pathTitle: 'How the thread got here',
  bugsTitle: 'Every web catches bugs',
  bugsIntro: 'Five kinds get into my code, and they get into this site too. When one lands on the web at the top of the page, click it and she’ll deal with it. Catch all five and something happens to her.' + (flags.nightShift ? ' Or take the night shift and catch them by the dozen.' : ''),
  startShift: 'Start the night shift', caughtOf: 'caught', feature: ['It’s not a bug', 'It’s a feature. She’s letting it go.'], webTorn: 'It tore the web. She’ll have to mend it.', notCaught: 'Not caught yet',
  allTitle: 'All five caught, and she’s turned green.', allLink: 'See how it’s spun',
  guestsTitle: 'Leave a bug. I’ll catch it.',
  guestsIntro: 'Pick one and let it go. Everyone who visits shares this web, so your bug stays here for the next person, with no name attached.',
  guestsNone: 'No one has left a bug yet.', guestsOne: '1 bug left here so far, and caught.', guestsMany: '{n} bugs left here so far, all caught.',
  guestsDone: 'Got it. That one’s yours.', guestsOffline: 'The shared web can’t be reached right now. I’ll add yours when it’s back.',
  contactTitle: 'Got something that needs weaving?', elsewhere: 'Elsewhere',
  climb: 'Back to the top', skip: 'Skip to the projects',
  story: { problem: 'The knot', built: 'What I built', result: 'Where it stands', next: 'Next story', back: 'Back to the web', madeWith: 'Made with', overview: 'In short', features: 'What it does', since: 'First release', runsOn: 'Runs on', kind: 'Category', facts: 'At a glance' },
  work: { title: 'All my projects', intro: 'TV and lottery apps, everyday services for Greece, a café full of card games and a few tools. Some have a case study. Most of the others you can open straight from here.', description: 'Every app, site and tool by Nick Stampoulis, with case studies on how the main ones were built.', studies: 'Case studies', rest: 'More projects', read: 'Read the case study', all: 'All projects' },
  xmas: { tree: 'Christmas tree', units: ['days', 'hours', 'min', 'sec'], christmas: 'until Christmas', newYear: 'until New Year', merry: 'Merry Christmas!', happy: 'Happy New Year!' },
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
  description: 'Ο Νίκος Σταμπουλής είναι senior Android engineer. Οι δικές του εφαρμογές έχουν πάνω από ένα εκατομμύριο εγκαταστάσεις και περίπου 400.000 ενεργούς χρήστες.',
  intro: 'Είμαι ο Νίκος, senior Android engineer. Οι δικές μου εφαρμογές έχουν πάνω από ένα εκατομμύριο εγκαταστάσεις και περίπου 400.000 ενεργούς χρήστες.',
  seeProjects: 'Δες τα έργα', emailMe: 'Στείλε μου email',
  nudgeMouse: 'Έλα, τράβα μια κλωστή.', nudgeThumb: 'Έλα, άγγιξε μια κλωστή.',
  sound: 'Ήχος', noSpiders: 'Χωρίς αράχνες', nav: { stories: 'Έργα', about: 'Για μένα', contact: 'Επικοινωνία' },
  webTitle: '16 έργα, 5 κλωστές',
  webHelp: ['Άνοιξε μια σταγόνα για να δεις τι έχει μέσα, ή ', 'διάβασέ τα σε λίστα', '.'],
  close: 'Κλείσιμο', sameThread: 'Στην ίδια κλωστή', readStory: 'Διάβασε την ιστορία',
  storiesTitle: 'Έξι που αξίζουν μια πιο κοντινή ματιά', moreTitle: 'Και άλλα δέκα στον ιστό',
  silksTitle: 'Με τι δουλεύω',
  silksIntro: 'Επτά κλωστές κρατούν τη δουλειά μου. Τράβα μία, ή άνοιξε μια εφαρμογή για να δεις τι κρατάει.', seenIn: 'Θα το δεις στα',
  pathTitle: 'Πώς έφτασε η κλωστή ως εδώ',
  bugsTitle: 'Κάθε ιστός πιάνει έντομα',
  bugsIntro: 'Πέντε είδη bugs μπαίνουν στον κώδικά μου, και μπαίνουν και σε αυτό το site. Όταν κάποιο κολλήσει στον ιστό στην αρχή της σελίδας, πάτησέ το και θα το αναλάβει εκείνη. Πιάσε και τα πέντε και κάτι θα της συμβεί.' + (flags.nightShift ? ' Ή πιάσε νυχτερινή βάρδια και μάζεψέ τα με τη ντουζίνα.' : ''),
  startShift: 'Ξεκίνα τη νυχτερινή βάρδια', caughtOf: 'πιασμένα', feature: ['Δεν είναι bug', 'Είναι feature. Το αφήνει να φύγει.'], webTorn: 'Έσκισε τον ιστό. Τώρα πρέπει να τον φτιάξει.', notCaught: 'Δεν πιάστηκε ακόμη',
  allTitle: 'Τα έπιασες και τα πέντε, κι εκείνη έγινε πράσινη.', allLink: 'Δες πώς υφαίνεται',
  guestsTitle: 'Άσε ένα bug. Θα το πιάσω.',
  guestsIntro: 'Διάλεξε ένα και άφησέ το να φύγει. Ο ιστός είναι κοινός για όλους όσοι περνούν, οπότε το δικό σου μένει εδώ για τον επόμενο, χωρίς όνομα.',
  guestsNone: 'Κανείς δεν έχει αφήσει bug ακόμη.', guestsOne: '1 bug ως τώρα, και πιάστηκε.', guestsMany: '{n} bugs ως τώρα, όλα πιασμένα.',
  guestsDone: 'Το έπιασα. Αυτό είναι δικό σου.', guestsOffline: 'Ο κοινός ιστός δεν απαντά αυτή τη στιγμή. Θα προσθέσω το δικό σου μόλις επανέλθει.',
  contactTitle: 'Έχεις κάτι που θέλει ύφανση;', elsewhere: 'Αλλού',
  climb: 'Πίσω στην κορυφή', skip: 'Μετάβαση στα έργα',
  story: { problem: 'Ο κόμπος', built: 'Τι έφτιαξα', result: 'Πού βρίσκεται', next: 'Επόμενη ιστορία', back: 'Πίσω στον ιστό', madeWith: 'Φτιαγμένο με', overview: 'Με λίγα λόγια', features: 'Τι κάνει', since: 'Πρώτη κυκλοφορία', runsOn: 'Τρέχει σε', kind: 'Κατηγορία', facts: 'Με μια ματιά' },
  work: { title: 'Όλα τα έργα μου', intro: 'Εφαρμογές για τηλεόραση και κληρώσεις, υπηρεσίες για την καθημερινότητα στην Ελλάδα, ένα καφενείο γεμάτο χαρτιά και μερικά εργαλεία. Κάποια έχουν τη δική τους ιστορία. Τα περισσότερα από τα υπόλοιπα τα ανοίγεις κατευθείαν από εδώ.', description: 'Όλες οι εφαρμογές, τα sites και τα εργαλεία του Νίκου Σταμπουλή, και πώς φτιάχτηκαν τα κυριότερα.', studies: 'Οι ιστορίες τους', rest: 'Περισσότερα έργα', read: 'Διάβασε την ιστορία', all: 'Όλα τα έργα' },
  xmas: { tree: 'Χριστουγεννιάτικο δέντρο', units: ['ημέρες', 'ώρες', 'λεπτά', 'δευτ.'], christmas: 'για τα Χριστούγεννα', newYear: 'για την Πρωτοχρονιά', merry: 'Καλά Χριστούγεννα!', happy: 'Καλή χρονιά!' },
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

/** How each thread is drawn: a spider's seven silks, though the page only names the skills. */
export type SilkKind = 'drag' | 'spiral' | 'scaffold' | 'anchor' | 'glue' | 'wrap' | 'egg';
export const silks: { kind: SilkKind; skill: Text; text: Text; apps: string[] }[] = [
  { kind: 'drag', skill: { en: 'Kotlin and Android', el: 'Kotlin και Android' }, apps: ['tv-mexico', 'greek-tv-radio'],
    text: { en: 'Android since 2013, Kotlin every day.', el: 'Android από το 2013, Kotlin κάθε μέρα.' } },
  { kind: 'spiral', skill: { en: 'Jetpack Compose', el: 'Jetpack Compose' }, apps: ['greek-tv-lite', 'greek-tv-guide'],
    text: { en: 'The screens people touch, and the design systems behind them.', el: 'Οι οθόνες που αγγίζει ο κόσμος, και τα design systems πίσω τους.' } },
  { kind: 'scaffold', skill: { en: 'Architecture', el: 'Αρχιτεκτονική' }, apps: ['greek-tv-radio', 'kino'],
    text: { en: 'Separate modules, MVI, and tests that keep them separate.', el: 'Ξεχωριστά modules, MVI, και tests που τα κρατούν ξεχωριστά.' } },
  { kind: 'anchor', skill: { en: 'Kotlin Multiplatform', el: 'Kotlin Multiplatform' }, apps: ['efuel', 'efimereuon'],
    text: { en: 'One codebase for Android and iPhone.', el: 'Ένας κώδικας για Android και iPhone.' } },
  { kind: 'glue', skill: { en: 'Backends at the edge', el: 'Backend στο edge' }, apps: ['efimereuon', 'tvwatch'],
    text: { en: 'Small, fast services in TypeScript on Cloudflare Workers.', el: 'Μικρές, γρήγορες υπηρεσίες σε TypeScript, πάνω σε Cloudflare Workers.' } },
  { kind: 'wrap', skill: { en: 'Shipping', el: 'Κυκλοφορία' }, apps: ['lucky-play', 'usa-lotteries'],
    text: { en: 'Store releases, CI, remote settings and push.', el: 'Εκδόσεις στα stores, CI, ρυθμίσεις από μακριά και push.' } },
  { kind: 'egg', skill: { en: 'Web and 3D', el: 'Web και 3D' }, apps: ['roomfold', 'greektv-live'],
    text: { en: 'React, Next.js, and 3D in the browser.', el: 'React, Next.js και 3D στον browser.' } },
];

export const steps: { when: Text; what: Text; where: Text }[] = [
  { when: { en: '2026 to now', el: '2026 ως σήμερα' }, what: { en: 'Senior Android Engineer', el: 'Senior Android Engineer' }, where: { en: 'Kaizen Gaming', el: 'Kaizen Gaming' } },
  { when: { en: '2023 to 2026', el: '2023 ως 2026' }, what: { en: 'Android Engineer', el: 'Android Engineer' }, where: { en: 'Kaizen Gaming', el: 'Kaizen Gaming' } },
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
