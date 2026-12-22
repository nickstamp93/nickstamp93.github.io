export type Lang = 'en' | 'el';
export type Text<T = string> = Record<Lang, T>;
export type GroupId = 'tv' | 'greece' | 'lotteries' | 'games' | 'tools';

export interface Link { store: 'play' | 'ios' | 'web'; label: string; href: string }

export interface Project {
  id: string;
  name: string;
  group: GroupId;
  blurb: Text;
  facts: Text<string[]>;
  links: Link[];
  /** Shown in place of a store when there is nothing to open yet. */
  status?: Text;
  /** Background painted behind transparent icons. */
  bg: string;
  flagship?: boolean;
  /** Where the drop hangs: degrees clockwise from the right, and 0 (hub) to 1 (rim). */
  at: [angle: number, reach: number];
  /** The same on a narrow screen, as a share of the web's half width and half height. */
  phone: [x: number, y: number];
}

/** `at` is where the thread's name sits, in degrees; `out` moves it off the rim. */
export const groups: { id: GroupId; name: Text; at: number; out?: number }[] = [
  { id: 'tv', name: { en: 'TV and radio', el: 'Τηλεόραση και ραδιόφωνο' }, at: 1 },
  { id: 'greece', name: { en: 'Everyday Greece', el: 'Καθημερινή Ελλάδα' }, at: 114 },
  { id: 'lotteries', name: { en: 'Lotteries', el: 'Κληρώσεις' }, at: 174 },
  { id: 'games', name: { en: 'Games', el: 'Παιχνίδια' }, at: 213, out: 0.95 },
  { id: 'tools', name: { en: 'Tools', el: 'Εργαλεία' }, at: 277 },
];

const play = (id: string): Link => ({
  store: 'play', label: 'Google Play',
  href: `https://play.google.com/store/apps/details?id=${id}`,
});
const ios = (id: string): Link => ({ store: 'ios', label: 'App Store', href: `https://apps.apple.com/app/id${id}` });
const web = (host: string): Link => ({ store: 'web', label: host, href: `https://${host}` });

export const projects: Project[] = [
  {
    id: 'greek-tv-radio', name: 'Greek TV & Radio', group: 'tv', flagship: true, bg: '#00cf9b', at: [-46, 0.6], phone: [0.5, -0.34],
    blurb: {
      en: 'Live Greek television, radio and a full TV guide, on phones, tablets and Android TV.',
      el: 'Ζωντανή ελληνική τηλεόραση, ραδιόφωνο και πλήρες πρόγραμμα, σε κινητό, tablet και Android TV.',
    },
    facts: {
      en: ['100K+ installs on Google Play', 'Kotlin, Jetpack Compose'],
      el: ['100K+ εγκαταστάσεις στο Google Play', 'Kotlin, Jetpack Compose'],
    },
    links: [play('com.nickstamp.tvradio_gr'), web('greektvapp.gr')],
  },
  {
    id: 'tv-mexico', name: 'TV Mexico HD Lite', group: 'tv', flagship: true, bg: '#3a8f3c', at: [36, 0.6], phone: [0.62, 0.36],
    blurb: {
      en: 'Live Mexican television in a small, fast app. The most installed thing I have made.',
      el: 'Ζωντανή μεξικάνικη τηλεόραση σε μια μικρή, γρήγορη εφαρμογή. Η πιο δημοφιλής που έχω φτιάξει.',
    },
    facts: {
      en: ['500K+ installs on Google Play', 'Kotlin, Jetpack Compose'],
      el: ['500K+ εγκαταστάσεις στο Google Play', 'Kotlin, Jetpack Compose'],
    },
    links: [play('com.nickstamp.mexicotv'), web('mexicotv.live')],
  },
  {
    id: 'greek-tv-lite', name: 'Greek TV Lite', group: 'tv', bg: '#1a77d6', at: [-62, 0.95], phone: [0.34, -0.74],
    blurb: {
      en: 'Greek channels and the TV guide, stripped down so it opens fast.',
      el: 'Ελληνικά κανάλια και πρόγραμμα, χωρίς τίποτα περιττό, για να ανοίγει αμέσως.',
    },
    facts: {
      en: ['100K+ installs on Google Play', 'Kotlin, Jetpack Compose'],
      el: ['100K+ εγκαταστάσεις στο Google Play', 'Kotlin, Jetpack Compose'],
    },
    links: [play('com.nickstamp.greektvlite')],
  },
  {
    id: 'greek-tv-guide', name: 'Greek TV Guide', group: 'tv', bg: '#dfe9f2', at: [-4, 0.55], phone: [0.5, 0.12],
    blurb: {
      en: 'What is on tonight across the Greek channels, for iPhone and iPad.',
      el: 'Τι παίζει απόψε στα ελληνικά κανάλια, για iPhone και iPad.',
    },
    facts: {
      en: ['Kotlin Multiplatform, Compose Multiplatform'],
      el: ['Kotlin Multiplatform, Compose Multiplatform'],
    },
    links: [ios('6743926010')],
  },
  {
    id: 'greektv-live', name: 'greektv.live', group: 'tv', bg: '#8cc4f2', at: [-36, 0.95], phone: [0.88, -0.56],
    blurb: {
      en: 'Greek television live in the browser, with the full TV guide and a place to keep your favourite channels.',
      el: 'Ελληνική τηλεόραση ζωντανά στον browser, με πλήρες πρόγραμμα και τα αγαπημένα σου κανάλια μαζεμένα.',
    },
    facts: {
      en: ['Next.js, TypeScript'],
      el: ['Next.js, TypeScript'],
    },
    links: [{ store: 'web', label: 'greektv.live', href: 'https://www.greektv.live/tv' }],
  },
  {
    id: 'tvwatch', name: 'TvWatch', group: 'tv', bg: '#f3ecfb', at: [-17, 0.93], phone: [0.9, -0.09],
    blurb: {
      en: 'Free live channels from around the world, organised by country.',
      el: 'Δωρεάν ζωντανά κανάλια από όλο τον κόσμο, ανά χώρα.',
    },
    facts: {
      en: ['Next.js, TypeScript, Cloudflare'],
      el: ['Next.js, TypeScript, Cloudflare'],
    },
    links: [web('tvwatch.app')],
  },
  {
    id: 'romania-tv', name: 'Romania TV', group: 'tv', bg: '#ef870f', at: [17, 0.95], phone: [0.74, 0.74],
    blurb: {
      en: 'Romanian channels online, built on the same foundations as the Mexican and Greek apps.',
      el: 'Ρουμανικά κανάλια online, πάνω στην ίδια βάση με τις εφαρμογές για Μεξικό και Ελλάδα.',
    },
    facts: {
      en: ['Next.js, TypeScript'],
      el: ['Next.js, TypeScript'],
    },
    links: [web('romaniatv.app')],
  },
  {
    id: 'efuel', name: 'efuel.gr', group: 'greece', flagship: true, bg: '#e9eef2', at: [96, 0.6], phone: [-0.14, 0.47],
    blurb: {
      en: 'Fuel prices across Greece, by city and by station, with electric chargers alongside.',
      el: 'Τιμές καυσίμων σε όλη την Ελλάδα, ανά πόλη και πρατήριο, μαζί με φορτιστές για ηλεκτρικά.',
    },
    facts: {
      en: ['Web, Android and iOS', 'React, Kotlin Multiplatform'],
      el: ['Web, Android και iOS', 'React, Kotlin Multiplatform'],
    },
    links: [web('efuel.gr'), play('com.nickstamp.efuel'), ios('6826522431')],
  },
  {
    id: 'efimereuon', name: 'Efimereuon', group: 'greece', bg: '#00525c', at: [66, 0.86], phone: [0.14, 0.9],
    blurb: {
      en: 'Which pharmacies and hospitals are on duty right now, and how to reach them.',
      el: 'Ποια φαρμακεία και νοσοκομεία εφημερεύουν τώρα, και πώς θα πας.',
    },
    facts: {
      en: ['Web, Android and iOS', 'Next.js, Kotlin Multiplatform'],
      el: ['Web, Android και iOS', 'Next.js, Kotlin Multiplatform'],
    },
    links: [web('efimereuon.gr'), play('com.nickstamp.efimereuon'), ios('6826514208')],
  },
  {
    id: 'fylladia', name: 'efylladia', group: 'greece', bg: '#009a86', at: [92, 0.98], phone: [-0.36, 0.86],
    blurb: {
      en: 'Supermarket leaflets and offers, all in one place.',
      el: 'Φυλλάδια και προσφορές σούπερ μάρκετ, όλα σε ένα μέρος.',
    },
    facts: {
      en: ['Web, Android and iOS', 'Kotlin Multiplatform, TypeScript'],
      el: ['Web, Android και iOS', 'Kotlin Multiplatform, TypeScript'],
    },
    links: [web('efylladia.gr'), play('com.nickstamp.leaflets'), ios('6783383299')],
  },
  {
    id: 'ellada-live', name: 'ellada.live', group: 'greece', bg: '#14438c', at: [122, 0.88], phone: [-0.62, 0.57],
    blurb: {
      en: 'Greece today on one page: weather, open pharmacies, fuel, power cuts, TV and news.',
      el: 'Η Ελλάδα σήμερα σε μία σελίδα: καιρός, φαρμακεία, καύσιμα, διακοπές ρεύματος, τηλεόραση και ειδήσεις.',
    },
    facts: {
      en: ['TypeScript'],
      el: ['TypeScript'],
    },
    links: [web('ellada.live')],
  },
  {
    id: 'kino', name: 'Kino', group: 'lotteries', flagship: true, bg: '#012c45', at: [180, 0.6], phone: [-0.62, -0.05],
    blurb: {
      en: 'Live draws, slips and statistics for the Greek Kino game.',
      el: 'Ζωντανές κληρώσεις, δελτία και στατιστικά για το ΚΙΝΟ.',
    },
    facts: {
      en: ['100K+ installs on Google Play', 'Kotlin'],
      el: ['100K+ εγκαταστάσεις στο Google Play', 'Kotlin'],
    },
    links: [play('kinoapp.nickstamp.com.kinoapp'), ios('6826540251')],
  },
  {
    id: 'lucky-play', name: 'Lucky Play', group: 'lotteries', bg: '#532da6', at: [157, 0.92], phone: [-0.78, 0.31],
    blurb: {
      en: 'All the Greek lotteries together, with results, statistics, prize tables and your own slips.',
      el: 'Όλες οι ελληνικές κληρώσεις μαζί, με αποτελέσματα, στατιστικά, πίνακες κερδών και τα δικά σου δελτία.',
    },
    facts: {
      en: ['50K+ installs on Google Play', 'Kotlin Multiplatform, Compose Multiplatform'],
      el: ['50K+ εγκαταστάσεις στο Google Play', 'Kotlin Multiplatform, Compose Multiplatform'],
    },
    links: [play('com.nickstamp.greeklotteries'), ios('6754394006'), web('luckyplay.gr')],
  },
  {
    id: 'usa-lotteries', name: 'USA lottery results', group: 'lotteries', bg: '#007f90', at: [196, 0.95], phone: [-0.68, -0.33],
    blurb: {
      en: 'Results and statistics for the big American draws.',
      el: 'Αποτελέσματα και στατιστικά για τις μεγάλες αμερικανικές κληρώσεις.',
    },
    facts: {
      en: ['1K+ installs on Google Play', 'Kotlin Multiplatform'],
      el: ['1K+ εγκαταστάσεις στο Google Play', 'Kotlin Multiplatform'],
    },
    links: [play('com.nickstamp.usa_lotteries'), ios('6759363364')],
  },
  {
    id: 'kafeneio', name: 'Το Καφενείο', group: 'games', bg: '#1a0f08', at: [229, 0.72], phone: [-0.62, -0.62],
    blurb: {
      en: 'Greek café games on a marble table, against six regulars who learn to count your cards.',
      el: 'Παιχνίδια του καφενείου σε μαρμάρινο τραπέζι, με έξι θαμώνες που μαθαίνουν να μετράνε τα χαρτιά σου.',
    },
    facts: {
      en: ['TypeScript, Cloudflare'],
      el: ['TypeScript, Cloudflare'],
    },
    links: [], status: { en: 'In development', el: 'Υπό ανάπτυξη' },
  },
  {
    id: 'roomfold', name: 'Roomfold', group: 'tools', flagship: true, bg: '#19304f', at: [277, 0.62], phone: [0, -0.5],
    blurb: {
      en: 'Draw your room to scale, arrange the furniture, then see it in 3D.',
      el: 'Σχεδίασε το δωμάτιό σου σε κλίμακα, στήσε τα έπιπλα και μετά δες το σε 3D.',
    },
    facts: {
      en: ['No account needed to start', 'TypeScript, 3D in the browser'],
      el: ['Ξεκινάς χωρίς λογαριασμό', 'TypeScript, 3D στον browser'],
    },
    links: [web('roomfold.app')],
  },
  {
    id: 'storage-ritual', name: 'Storage Ritual', group: 'tools', bg: '#22404e', at: [257, 0.95], phone: [-0.3, -0.9],
    blurb: {
      en: 'A careful Mac utility that shows developers what is eating their disk before it cleans anything.',
      el: 'Ένα προσεκτικό εργαλείο για Mac που δείχνει στους developers τι τρώει τον δίσκο τους πριν καθαρίσει οτιδήποτε.',
    },
    facts: {
      en: ['Swift, native macOS'],
      el: ['Swift, εγγενές macOS'],
    },
    links: [], status: { en: 'Not public yet', el: 'Δεν έχει κυκλοφορήσει ακόμη' },
  },
];
