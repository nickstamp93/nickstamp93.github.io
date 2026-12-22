import type { Text } from './projects';

export interface Story {
  id: string;
  title: Text;
  stat?: Text;
  statLabel?: Text;
  problem: Text;
  built: Text<string[]>;
  result: Text;
  /** The first two are on the home page. */
  shots: { src: string; tv?: boolean; alt: Text }[];
  wide?: boolean;
  /** Taken on an iPhone, in both languages. The Greek ones are in `shots/el`. The others are Android's and show their own camera. */
  iphone?: boolean;
  /** Backdrop for the screenshots, when the icon's own colour is too pale. */
  art?: string;
}

/** In the order they appear on the home page. */
export const stories: Story[] = [
  {
    id: 'tv-mexico',
    title: { en: 'One app, many countries', el: 'Μία εφαρμογή, πολλές χώρες' },
    stat: { en: '500K+', el: '500K+' },
    statLabel: { en: 'installs on Google Play', el: 'εγκαταστάσεις στο Google Play' },
    problem: {
      en: 'Live TV needs the same things everywhere: a channel list, a guide, and a player that doesn’t give up. What changes from country to country is the channels, the language and the look.',
      el: 'Η ζωντανή τηλεόραση χρειάζεται παντού τα ίδια: λίστα καναλιών, πρόγραμμα και έναν player που δεν τα παρατάει. Αυτό που αλλάζει από χώρα σε χώρα είναι τα κανάλια, η γλώσσα και η εμφάνιση.',
    },
    built: {
      en: [
        'One codebase with a version per country. Mexico, Greece and Romania share the player, the guide and the settings, and each brings its own channels, colours and store page.',
        'When a stream fails, the player tries the next source by itself, so people keep watching instead of hunting for a button.',
        'The Mexican guide opens with every channel at once. That exposed slow schedule work, which I moved off the main thread.',
      ],
      el: [
        'Ένας κώδικας, μία έκδοση για κάθε χώρα. Μεξικό, Ελλάδα και Ρουμανία μοιράζονται τον player, το πρόγραμμα και τις ρυθμίσεις, και κάθε μία έχει τα δικά της κανάλια, χρώματα και σελίδα στο store.',
        'Όταν μια ροή πέσει, ο player δοκιμάζει μόνος του την επόμενη πηγή, ώστε να συνεχίζεις να βλέπεις χωρίς να ψάχνεις κουμπί.',
        'Το πρόγραμμα του Μεξικού ανοίγει με όλα τα κανάλια μαζί. Αυτό έδειξε πού αργούσε η επεξεργασία, και τη μετέφερα εκτός του main thread.',
      ],
    },
    result: {
      en: 'More installs than anything else I have made. Each new country is mostly configuration.',
      el: 'Περισσότερες εγκαταστάσεις από οτιδήποτε άλλο έχω φτιάξει. Κάθε νέα χώρα είναι κυρίως ρυθμίσεις.',
    },
    shots: [
      { src: 'tv-mexico-1', alt: { en: 'The channel list', el: 'Η λίστα καναλιών' } },
      { src: 'tv-mexico-2', alt: { en: 'The programme guide, with every channel at once', el: 'Το πρόγραμμα, με όλα τα κανάλια μαζί' } },
      { src: 'tv-mexico-3', alt: { en: 'The channel grid in dark mode', el: 'Το πλέγμα καναλιών σε σκούρο θέμα' } },
    ],
  },
  {
    id: 'greek-tv-radio',
    title: { en: 'From your pocket to the sofa', el: 'Από την τσέπη στον καναπέ' },
    stat: { en: '100K+', el: '100K+' },
    statLabel: { en: 'installs on Google Play', el: 'εγκαταστάσεις στο Google Play' },
    problem: {
      en: 'You hold a phone and tap it. You drive a television from across the room with a handful of buttons. The same app has to feel at home on both.',
      el: 'Το κινητό το κρατάς και το αγγίζεις. Την τηλεόραση την οδηγείς από την άλλη άκρη του δωματίου με λίγα κουμπιά. Η ίδια εφαρμογή πρέπει να νιώθει σαν στο σπίτι της και στα δύο.',
    },
    built: {
      en: [
        'Two interfaces over one core: Jetpack Compose for phones and tablets, and a separate one built for the TV remote.',
        'More than 30 modules, with tests that fail the build when one reaches somewhere it shouldn’t.',
        'Channel and station lists come from an edge network, with a second source ready if the first one lets go.',
      ],
      el: [
        'Δύο περιβάλλοντα πάνω σε έναν πυρήνα: Jetpack Compose για κινητά και tablet, και ξεχωριστό για το τηλεχειριστήριο.',
        'Πάνω από 30 modules, με tests που σταματούν το build όταν κάποιο απλώνεται εκεί που δεν πρέπει.',
        'Οι λίστες καναλιών και σταθμών έρχονται από edge δίκτυο, με δεύτερη πηγή έτοιμη αν η πρώτη αφήσει.',
      ],
    },
    result: {
      en: 'More than four years of releases, and still a codebase I can change without holding my breath.',
      el: 'Πάνω από τέσσερα χρόνια εκδόσεων, και ακόμη ένας κώδικας που αλλάζω χωρίς να κρατάω την ανάσα μου.',
    },
    shots: [
      { src: 'greek-tv-radio-1', tv: true, alt: { en: 'The app on a television, driven by the remote', el: 'Η εφαρμογή στην τηλεόραση, με το τηλεχειριστήριο' } },
      { src: 'greek-tv-radio-2', alt: { en: 'Live channels on a phone', el: 'Τα κανάλια στο κινητό' } },
      { src: 'greek-tv-radio-3', alt: { en: 'The TV guide on a phone', el: 'Το πρόγραμμα τηλεόρασης στο κινητό' } },
      { src: 'greek-tv-radio-4', alt: { en: 'Radio stations on a phone', el: 'Οι ραδιοφωνικοί σταθμοί στο κινητό' } },
    ],
  },
  {
    id: 'kino', iphone: true,
    title: { en: 'A draw every five minutes', el: 'Μία κλήρωση κάθε πέντε λεπτά' },
    stat: { en: '100K+', el: '100K+' },
    statLabel: { en: 'installs on Google Play', el: 'εγκαταστάσεις στο Google Play' },
    problem: {
      en: 'Kino never stops for long. People open the app to check one thing, often, so the answer has to be correct and readable at a glance.',
      el: 'Το ΚΙΝΟ δεν σταματά για πολύ. Ανοίγεις την εφαρμογή για να δεις ένα πράγμα, συχνά, οπότε η απάντηση πρέπει να είναι σωστή και να διαβάζεται με μια ματιά.',
    },
    built: {
      en: [
        'Live draws, saved slips you can check against the results, number search and statistics.',
        'The rules for matching, cost and odds live in a shared library, away from the screens, where they can be tested on their own.',
        'Tablets get layouts of their own, tested in both orientations.',
      ],
      el: [
        'Ζωντανές κληρώσεις, αποθηκευμένα δελτία που ελέγχεις με τα αποτελέσματα, αναζήτηση αριθμών και στατιστικά.',
        'Οι κανόνες για επιτυχίες, κόστος και πιθανότητες ζουν σε κοινή βιβλιοθήκη, μακριά από τις οθόνες, όπου ελέγχονται μόνοι τους.',
        'Τα tablet έχουν δικές τους διατάξεις, δοκιμασμένες και στους δύο προσανατολισμούς.',
      ],
    },
    result: {
      en: 'A long-running Android app that reached iPhone and iPad in October 2026.',
      el: 'Μια εφαρμογή με χρόνια στο Android, που έφτασε σε iPhone και iPad τον Οκτώβριο του 2026.',
    },
    shots: [
      { src: 'kino-1', alt: { en: 'The latest draws', el: 'Οι τελευταίες κληρώσεις' } },
      { src: 'kino-2', alt: { en: 'Number and column statistics', el: 'Στατιστικά αριθμών και στηλών' } },
      { src: 'kino-3', alt: { en: 'Checking a slip’s winnings', el: 'Έλεγχος κερδών ενός δελτίου' } },
      { src: 'kino-4', alt: { en: 'Saved slips', el: 'Αποθηκευμένα δελτία' } },
      { src: 'kino-5', alt: { en: 'Searching past draws for a set of numbers', el: 'Αναζήτηση αριθμών σε παλιές κληρώσεις' } },
      { src: 'kino-6', alt: { en: 'Prizes and odds', el: 'Κέρδη και πιθανότητες' } },
    ],
  },
  {
    id: 'efuel', iphone: true,
    art: '#0a7a74',
    title: { en: 'The cheapest litre near you', el: 'Το φθηνότερο λίτρο κοντά σου' },
    problem: {
      en: 'Two stations a minute apart can charge very different prices. The numbers are public, but they are no help if you can’t compare them when the tank is low.',
      el: 'Δύο πρατήρια σε απόσταση ενός λεπτού μπορεί να έχουν πολύ διαφορετικές τιμές. Οι αριθμοί είναι δημόσιοι, αλλά δεν βοηθούν αν δεν μπορείς να τους συγκρίνεις όταν ανάβει το λαμπάκι.',
    },
    built: {
      en: [
        'A website that shows what each price is and when it was declared, with its history. The map only loads when you ask for it.',
        'Every response is checked before it is shown or saved, because a wrong price is worse than no price.',
        'Android and iOS apps from one Kotlin codebase, adding a refuelling log and a trip calculator.',
      ],
      el: [
        'Ένα site που δείχνει κάθε τιμή, πότε δηλώθηκε και το ιστορικό της. Ο χάρτης φορτώνει μόνο όταν τον ζητήσεις.',
        'Κάθε απάντηση ελέγχεται πριν εμφανιστεί ή αποθηκευτεί, γιατί μια λάθος τιμή είναι χειρότερη από καμία.',
        'Εφαρμογές Android και iOS από έναν κώδικα Kotlin, με ημερολόγιο ανεφοδιασμού και υπολογισμό διαδρομής.',
      ],
    },
    result: {
      en: 'On the web, Google Play and the App Store, with electric chargers alongside the pumps.',
      el: 'Στο web, στο Google Play και στο App Store, με φορτιστές για ηλεκτρικά δίπλα στις αντλίες.',
    },
    shots: [
      { src: 'efuel-1', alt: { en: 'Stations sorted by price', el: 'Πρατήρια ανά τιμή' } },
      { src: 'efuel-2', alt: { en: 'Stations on the map', el: 'Πρατήρια στον χάρτη' } },
      { src: 'efuel-3', alt: { en: 'Electric chargers nearby', el: 'Φορτιστές για ηλεκτρικά κοντά σου' } },
      { src: 'efuel-4', alt: { en: 'Price history for one station', el: 'Ιστορικό τιμών ενός πρατηρίου' } },
      { src: 'efuel-5', alt: { en: 'The refuelling log', el: 'Το ημερολόγιο ανεφοδιασμού' } },
      { src: 'efuel-6', alt: { en: 'Setting up a vehicle', el: 'Ρύθμιση ενός οχήματος' } },
    ],
  },
  {
    id: 'efimereuon', iphone: true,
    title: { en: 'Which pharmacy is open now?', el: 'Ποιο φαρμακείο εφημερεύει;' },
    problem: {
      en: 'It’s late, someone is unwell, and you need a pharmacy or a hospital. That is no time to read through a timetable.',
      el: 'Είναι αργά, κάποιος δεν είναι καλά και χρειάζεσαι φαρμακείο ή νοσοκομείο. Δεν είναι ώρα να ψάχνεις σε πίνακες.',
    },
    built: {
      en: [
        'Search near you or pick an area, for today or tomorrow. Each result shows whether it is open now or about to close, with a button to call and one for directions.',
        'The hours always follow the clock in Greece, wherever your phone thinks it is. Shifts that run into each other are read as one.',
        'If a list arrives incomplete, the website says so. It never tells you a place doesn’t exist because some data went missing.',
      ],
      el: [
        'Ψάχνεις κοντά σου ή διαλέγεις περιοχή, για σήμερα ή αύριο. Κάθε αποτέλεσμα δείχνει αν είναι ανοιχτό τώρα ή κλείνει σύντομα, με ένα κουμπί για κλήση και ένα για οδηγίες.',
        'Οι ώρες ακολουθούν πάντα το ρολόι της Ελλάδας, όπου κι αν νομίζει το κινητό σου ότι βρίσκεται. Οι βάρδιες που ενώνονται διαβάζονται σαν μία.',
        'Αν μια λίστα έρθει ελλιπής, το site το λέει. Δεν σου λέει ποτέ ότι κάτι δεν υπάρχει επειδή έλειπαν δεδομένα.',
      ],
    },
    result: {
      en: 'On the web, Google Play and the App Store, in Greek and English.',
      el: 'Στο web, στο Google Play και στο App Store, στα ελληνικά και στα αγγλικά.',
    },
    shots: [
      { src: 'efimereuon-1', alt: { en: 'Pharmacies on duty, with their hours', el: 'Φαρμακεία που εφημερεύουν, με τις ώρες τους' } },
      { src: 'efimereuon-2', alt: { en: 'Pharmacies on the map', el: 'Φαρμακεία στον χάρτη' } },
      { src: 'efimereuon-3', alt: { en: 'Hospitals and their clinics on duty', el: 'Νοσοκομεία και κλινικές που εφημερεύουν' } },
      { src: 'efimereuon-4', alt: { en: 'One pharmacy, with call and directions buttons', el: 'Ένα φαρμακείο, με κουμπιά για κλήση και οδηγίες' } },
      { src: 'efimereuon-5', alt: { en: 'Choosing where and when to search', el: 'Επιλογή περιοχής και ημέρας' } },
    ],
  },
  {
    id: 'roomfold',
    title: { en: 'Will the sofa fit?', el: 'Χωράει ο καναπές;' },
    stat: { en: '2D + 3D', el: '2D + 3D' },
    statLabel: { en: 'two views of the same room', el: 'δύο όψεις του ίδιου δωματίου' },
    problem: {
      en: 'Most of us plan a room by guessing, then carry the guess up three flights of stairs. Roomfold lets you measure first.',
      el: 'Οι περισσότεροι σχεδιάζουμε ένα δωμάτιο στο περίπου, και μετά ανεβάζουμε το περίπου τρεις ορόφους. Το Roomfold σε αφήνει να μετρήσεις πρώτα.',
    },
    built: {
      en: [
        'The blueprint and the 3D room edit the same model. Move a chair in one and it has already moved in the other.',
        'Furniture is drawn by code instead of loaded as heavy 3D files, so every piece can take the size you type in.',
        'You can walk through the room at eye level, or export a plan to scale.',
      ],
      el: [
        'Η κάτοψη και το 3D δωμάτιο αλλάζουν το ίδιο μοντέλο. Μετακινείς μια καρέκλα στο ένα και έχει ήδη μετακινηθεί στο άλλο.',
        'Τα έπιπλα σχεδιάζονται από κώδικα αντί να φορτώνονται ως βαριά 3D αρχεία, οπότε κάθε κομμάτι παίρνει τις διαστάσεις που γράφεις.',
        'Μπορείς να περπατήσεις στο δωμάτιο στο ύψος των ματιών, ή να εξαγάγεις σχέδιο σε κλίμακα.',
      ],
    },
    result: {
      en: 'Live at roomfold.app. You can start straight away, without an account.',
      el: 'Στον αέρα στο roomfold.app. Ξεκινάς αμέσως, χωρίς λογαριασμό.',
    },
    wide: true,
    shots: [
      { src: 'roomfold-1', alt: { en: 'A living room in the 3D view', el: 'Ένα σαλόνι στην προβολή 3D' } },
      { src: 'roomfold-2', alt: { en: 'Walking through a room at eye level', el: 'Περπατώντας στο δωμάτιο στο ύψος των ματιών' } },
      { src: 'roomfold-3', alt: { en: 'A kitchen in the 3D view', el: 'Μια κουζίνα στην προβολή 3D' } },
    ],
  },
];
