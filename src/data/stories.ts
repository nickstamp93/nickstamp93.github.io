import type { Text } from './projects';

export interface Story {
  id: string;
  title: Text;
  stat?: Text;
  statLabel?: Text;
  /** The year it first reached a store or the web. */
  since: number;
  runsOn: Text;
  madeWith: string;
  overview: Text;
  problem: Text;
  built: Text<string[]>;
  features: Text<string[]>;
  result: Text<string[]>;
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
    since: 2025, runsOn: { en: 'Android phones and tablets, Android TV', el: 'Κινητά και tablet Android, Android TV' },
    madeWith: 'Kotlin, Jetpack Compose, Media3, Room, Koin',
    overview: {
      en: 'A small app for watching free Mexican television live. You open it, pick a channel and it plays: no account, no subscription. The same code also makes my Greek and Romanian TV apps.',
      el: 'Μια μικρή εφαρμογή για δωρεάν μεξικάνικη τηλεόραση, ζωντανά. Την ανοίγεις, διαλέγεις κανάλι και παίζει, χωρίς λογαριασμό και χωρίς συνδρομή. Από τον ίδιο κώδικα βγαίνουν και οι εφαρμογές μου για Ελλάδα και Ρουμανία.',
    },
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
    features: {
      en: [
        'Live channels by category: news, sports, films, music',
        'A programme guide, with reminders for what you don’t want to miss',
        'Favourites, one tap away',
        'Casting to a television, and picture-in-picture while you do something else',
        'Picture quality you can lower when the connection is slow',
        'Light and dark themes',
      ],
      el: [
        'Ζωντανά κανάλια ανά κατηγορία: ειδήσεις, αθλητικά, ταινίες, μουσική',
        'Πρόγραμμα, με υπενθυμίσεις για όσα δεν θες να χάσεις',
        'Αγαπημένα, με ένα άγγιγμα',
        'Μετάδοση στην τηλεόραση, και picture-in-picture όσο κάνεις κάτι άλλο',
        'Ποιότητα εικόνας που χαμηλώνεις όταν η σύνδεση είναι αργή',
        'Φωτεινό και σκούρο θέμα',
      ],
    },
    result: {
      en: [
        'On Google Play since May 2025, and past 500,000 installs.',
        'More installs than anything else I have made. Each new country is mostly configuration.',
      ],
      el: [
        'Στο Google Play από τον Μάιο του 2025, με πάνω από 500.000 εγκαταστάσεις.',
        'Περισσότερες εγκαταστάσεις από οτιδήποτε άλλο έχω φτιάξει. Κάθε νέα χώρα είναι κυρίως ρυθμίσεις.',
      ],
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
    since: 2022, runsOn: { en: 'Android phones and tablets, Android TV', el: 'Κινητά και tablet Android, Android TV' },
    madeWith: 'Kotlin, Jetpack Compose, Leanback, Media3, Room, Koin',
    overview: {
      en: 'Free television and radio from Greece and Cyprus in one app, with a guide to what is on. It runs on the phone in your hand and on the television in the living room.',
      el: 'Δωρεάν τηλεόραση και ραδιόφωνο από Ελλάδα και Κύπρο σε μία εφαρμογή, με πρόγραμμα για το τι παίζει. Τρέχει στο κινητό που κρατάς και στην τηλεόραση του σαλονιού.',
    },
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
    features: {
      en: [
        'More than 180 TV channels and about 1,000 radio stations',
        'A TV guide up to five days ahead, with reminders',
        'One search across channels and programmes',
        'Casting and picture-in-picture',
        'Your own streams, added by link or m3u playlist',
        'Favourite channels and stations',
      ],
      el: [
        'Πάνω από 180 τηλεοπτικά κανάλια και περίπου 1.000 ραδιοφωνικοί σταθμοί',
        'Πρόγραμμα τηλεόρασης έως πέντε ημέρες μπροστά, με υπενθυμίσεις',
        'Μία αναζήτηση για κανάλια και εκπομπές',
        'Μετάδοση σε άλλη συσκευή και picture-in-picture',
        'Δικές σου ροές, με σύνδεσμο ή λίστα m3u',
        'Αγαπημένα κανάλια και σταθμοί',
      ],
    },
    result: {
      en: [
        'On Google Play since June 2022, with more than 100,000 installs.',
        'Rated 4.6 there, from more than 7,000 reviews.',
        'More than four years of releases, and still a codebase I can change without holding my breath.',
      ],
      el: [
        'Στο Google Play από τον Ιούνιο του 2022, με πάνω από 100.000 εγκαταστάσεις.',
        'Βαθμολογία 4,6, από περισσότερες από 7.000 κριτικές.',
        'Πάνω από τέσσερα χρόνια εκδόσεων, και ακόμη ένας κώδικας που αλλάζω χωρίς να κρατάω την ανάσα μου.',
      ],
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
    since: 2016, runsOn: { en: 'Android, iPhone and iPad', el: 'Android, iPhone και iPad' },
    madeWith: 'Kotlin Multiplatform, Compose Multiplatform, Room',
    overview: {
      en: 'A companion for Kino, the Greek numbers game with a draw every five minutes. It shows results as they come in, checks your slips and keeps the statistics. No real money is played in it.',
      el: 'Ένας βοηθός για το ΚΙΝΟ, με κλήρωση κάθε πέντε λεπτά. Δείχνει τα αποτελέσματα μόλις βγουν, ελέγχει τα δελτία σου και κρατά τα στατιστικά. Δεν παίζεις με πραγματικά χρήματα.',
    },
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
    features: {
      en: [
        'Results as each draw comes in',
        'Practice slips, checked against any draw',
        'Search for a set of numbers in past draws',
        'Statistics over as many draws as you choose',
        'Prizes and odds tables',
        'A random number generator',
        'Sharing a draw with friends',
      ],
      el: [
        'Αποτελέσματα μόλις βγει κάθε κλήρωση',
        'Εικονικά δελτία, που ελέγχεις με όποια κλήρωση θες',
        'Αναζήτηση συνδυασμού αριθμών σε παλιές κληρώσεις',
        'Στατιστικά για όσες κληρώσεις διαλέξεις',
        'Πίνακες με κέρδη και πιθανότητες',
        'Γεννήτρια τυχαίων αριθμών',
        'Κοινοποίηση κλήρωσης σε φίλους',
      ],
    },
    result: {
      en: [
        'On Google Play since April 2016, with more than 100,000 installs.',
        'Rated 4.4 there, from more than 1,500 reviews.',
        'A long-running Android app that reached iPhone and iPad in October 2026.',
      ],
      el: [
        'Στο Google Play από τον Απρίλιο του 2016, με πάνω από 100.000 εγκαταστάσεις.',
        'Βαθμολογία 4,4, από περισσότερες από 1.500 κριτικές.',
        'Μια εφαρμογή με χρόνια στο Android, που έφτασε σε iPhone και iPad τον Οκτώβριο του 2026.',
      ],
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
    since: 2026, runsOn: { en: 'Web, Android, iPhone and iPad', el: 'Web, Android, iPhone και iPad' },
    madeWith: 'React, TypeScript, Kotlin Multiplatform, Compose Multiplatform, MapLibre, Cloudflare Workers',
    overview: {
      en: 'A website and two apps for finding cheaper fuel in Greece. Search by city, by where you are or by a point on the map, and compare stations by price or distance.',
      el: 'Ένα site και δύο εφαρμογές για να βρίσκεις φθηνότερα καύσιμα στην Ελλάδα. Ψάχνεις με πόλη, με τη θέση σου ή με ένα σημείο στον χάρτη, και συγκρίνεις πρατήρια ανά τιμή ή απόσταση.',
    },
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
    features: {
      en: [
        'Petrol, diesel and LPG prices, each with the date it was declared',
        'Price history for every station',
        'National and city price bulletins',
        'Electric chargers by connector: Type 2, CCS, CHAdeMO or Schuko',
        'A refuelling log that works out your consumption',
        'A trip cost calculator, and a check on whether a detour is worth it',
        'Greek and English, light and dark, without an account',
      ],
      el: [
        'Τιμές για βενζίνη, diesel και υγραέριο, με την ημερομηνία που δηλώθηκαν',
        'Ιστορικό τιμών για κάθε πρατήριο',
        'Δελτία τιμών για όλη τη χώρα και ανά πόλη',
        'Φορτιστές ανά βύσμα: Type 2, CCS, CHAdeMO ή Schuko',
        'Ημερολόγιο ανεφοδιασμού που υπολογίζει την κατανάλωσή σου',
        'Υπολογισμός κόστους διαδρομής, και αν αξίζει μια παράκαμψη',
        'Ελληνικά και αγγλικά, φωτεινό και σκούρο θέμα, χωρίς λογαριασμό',
      ],
    },
    result: {
      en: [
        'On the web, Google Play and the App Store, with electric chargers alongside the pumps.',
        'The apps followed the website in November 2026.',
      ],
      el: [
        'Στο web, στο Google Play και στο App Store, με φορτιστές για ηλεκτρικά δίπλα στις αντλίες.',
        'Οι εφαρμογές ακολούθησαν το site τον Νοέμβριο του 2026.',
      ],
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
    since: 2026, runsOn: { en: 'Web, Android, iPhone and iPad', el: 'Web, Android, iPhone και iPad' },
    madeWith: 'Next.js, TypeScript, Kotlin Multiplatform, Compose Multiplatform, MapLibre, Cloudflare Workers',
    overview: {
      en: 'A website and two apps that answer one question: which pharmacy or hospital in Greece is on duty. The answer comes as a list or a map, with the hours, the address and the phone number.',
      el: 'Ένα site και δύο εφαρμογές που απαντούν σε μία ερώτηση: ποιο φαρμακείο ή νοσοκομείο εφημερεύει. Η απάντηση έρχεται σε λίστα ή χάρτη, με ώρες, διεύθυνση και τηλέφωνο.',
    },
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
    features: {
      en: [
        'Pharmacies by area, hospitals by city and clinic',
        'Today’s and tomorrow’s duties',
        'A filter for what is open right now',
        'List and map views',
        'Call or get directions with one tap',
        'Recent searches, kept only on your device',
        'No account, and location is optional',
      ],
      el: [
        'Φαρμακεία ανά περιοχή, νοσοκομεία ανά πόλη και κλινική',
        'Εφημερίες για σήμερα και αύριο',
        'Φίλτρο για όσα είναι ανοιχτά τώρα',
        'Προβολή σε λίστα και σε χάρτη',
        'Κλήση ή οδηγίες με ένα άγγιγμα',
        'Πρόσφατες αναζητήσεις, μόνο στη συσκευή σου',
        'Χωρίς λογαριασμό, και με προαιρετική τοποθεσία',
      ],
    },
    result: {
      en: [
        'On the web, Google Play and the App Store, in Greek and English.',
        'The apps followed the website in November 2026.',
      ],
      el: [
        'Στο web, στο Google Play και στο App Store, στα ελληνικά και στα αγγλικά.',
        'Οι εφαρμογές ακολούθησαν το site τον Νοέμβριο του 2026.',
      ],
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
    since: 2026, runsOn: { en: 'Any modern browser', el: 'Κάθε σύγχρονος browser' },
    madeWith: 'TypeScript, React, Three.js, Cloudflare',
    overview: {
      en: 'A room planner that runs in the browser. You type in your measurements, place furniture at its real size and look at the result in 3D before you move or buy anything.',
      el: 'Ένα εργαλείο σχεδιασμού δωματίων που τρέχει στον browser. Γράφεις τις διαστάσεις σου, βάζεις τα έπιπλα στο πραγματικό τους μέγεθος και βλέπεις το αποτέλεσμα σε 3D πριν μετακινήσεις ή αγοράσεις κάτι.',
    },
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
    features: {
      en: [
        'Walls, partitions, doors and windows, measured to the millimetre',
        'More than 150 kinds of furniture and fittings, all resizable',
        'Warnings when things overlap',
        'Furniture you can drag in 2D or in 3D',
        'Images and PDF plans to download, and links to share a room',
        'Rooms saved in your own browser, with a backup file you can keep',
      ],
      el: [
        'Τοίχοι, χωρίσματα, πόρτες και παράθυρα, με ακρίβεια χιλιοστού',
        'Πάνω από 150 είδη επίπλων και εξοπλισμού, όλα με διαστάσεις που αλλάζουν',
        'Προειδοποίηση όταν κάτι πέφτει πάνω σε κάτι άλλο',
        'Έπιπλα που σέρνεις σε 2D ή σε 3D',
        'Εικόνες και σχέδια PDF για λήψη, και σύνδεσμοι για να μοιραστείς ένα δωμάτιο',
        'Δωμάτια αποθηκευμένα στον δικό σου browser, με αρχείο backup που κρατάς',
      ],
    },
    result: {
      en: [
        'Live at roomfold.app. You can start straight away, without an account.',
        'The full editor is free. A one-time pass adds clean images, PDF plans and more homes, with no subscription.',
      ],
      el: [
        'Στον αέρα στο roomfold.app. Ξεκινάς αμέσως, χωρίς λογαριασμό.',
        'Ο πλήρης editor είναι δωρεάν. Ένα πάσο με εφάπαξ πληρωμή προσθέτει καθαρές εικόνες, σχέδια PDF και περισσότερα σπίτια, χωρίς συνδρομή.',
      ],
    },
    wide: true,
    shots: [
      { src: 'roomfold-1', alt: { en: 'A living room in the 3D view', el: 'Ένα σαλόνι στην προβολή 3D' } },
      { src: 'roomfold-2', alt: { en: 'Walking through a room at eye level', el: 'Περπατώντας στο δωμάτιο στο ύψος των ματιών' } },
      { src: 'roomfold-3', alt: { en: 'A kitchen in the 3D view', el: 'Μια κουζίνα στην προβολή 3D' } },
    ],
  },
];
