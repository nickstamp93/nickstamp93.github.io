import type { Text } from './projects';

/** "Got an idea?": the questions, what each answer means in practice, and which of my apps already do it. */
export type Part = 'phone' | 'web' | 'tv' | 'live' | 'map' | 'media' | 'remind' | 'account' | 'pay' | 'country';

/** `tag` goes on the web and beside my own apps, `label` on the button, `means` in the list of parts. */
export const parts: { id: Part; ask: 'where' | 'needs'; tag: Text; label: Text; means: Text }[] = [
  { id: 'phone', ask: 'where', tag: { en: 'Phone', el: 'Κινητό' }, label: { en: 'On a phone', el: 'Στο κινητό' },
    means: { en: 'An app for Android and iPhone, built from one codebase.', el: 'Μια εφαρμογή για Android και iPhone, από έναν κώδικα.' } },
  { id: 'web', ask: 'where', tag: { en: 'Web', el: 'Web' }, label: { en: 'In a browser', el: 'Στον browser' },
    means: { en: 'A website that opens from a link, with nothing to install.', el: 'Ένα site που ανοίγει με έναν σύνδεσμο, χωρίς εγκατάσταση.' } },
  { id: 'tv', ask: 'where', tag: { en: 'TV', el: 'Τηλεόραση' }, label: { en: 'On a television', el: 'Στην τηλεόραση' },
    means: { en: 'Screens of their own for the television, because a remote is not a finger.', el: 'Ξεχωριστές οθόνες για την τηλεόραση, γιατί το τηλεχειριστήριο δεν είναι δάχτυλο.' } },
  { id: 'live', ask: 'needs', tag: { en: 'Live data', el: 'Ζωντανά δεδομένα' }, label: { en: 'Show data that keeps changing', el: 'Να δείχνει δεδομένα που αλλάζουν' },
    means: { en: 'A small service that collects the data, checks it and keeps it fresh.', el: 'Μια μικρή υπηρεσία που μαζεύει τα δεδομένα, τα ελέγχει και τα κρατά φρέσκα.' } },
  { id: 'map', ask: 'needs', tag: { en: 'Map', el: 'Χάρτης' }, label: { en: 'Find things nearby', el: 'Να βρίσκει κάτι κοντά μου' },
    means: { en: 'A map and a search by distance, which still work when someone won’t share their location.', el: 'Χάρτης και αναζήτηση με απόσταση, που δουλεύουν και όταν κάποιος δεν δίνει την τοποθεσία του.' } },
  { id: 'media', ask: 'needs', tag: { en: 'Video and audio', el: 'Βίντεο και ήχος' }, label: { en: 'Play video or audio', el: 'Να παίζει βίντεο ή ήχο' },
    means: { en: 'A player that copes with slow connections and sources that fail.', el: 'Ένας player που αντέχει αργές συνδέσεις και πηγές που πέφτουν.' } },
  { id: 'remind', ask: 'needs', tag: { en: 'Reminders', el: 'Υπενθυμίσεις' }, label: { en: 'Remind people', el: 'Να στέλνει υπενθυμίσεις' },
    means: { en: 'Notifications, and a way to choose which ones arrive.', el: 'Ειδοποιήσεις, και τρόπος να διαλέγει ο καθένας ποιες θα παίρνει.' } },
  { id: 'account', ask: 'needs', tag: { en: 'Accounts', el: 'Λογαριασμοί' }, label: { en: 'Let people sign in', el: 'Να συνδέεσαι με λογαριασμό' },
    means: { en: 'Sign-in, lost passwords, and a way for people to delete their account.', el: 'Σύνδεση, ξεχασμένοι κωδικοί, και τρόπος να διαγράψει κάποιος τον λογαριασμό του.' } },
  { id: 'pay', ask: 'needs', tag: { en: 'Payments', el: 'Πληρωμές' }, label: { en: 'Take payments', el: 'Να δέχεται πληρωμές' },
    means: { en: 'Payments, receipts and refunds. When an app sells digital things, the stores usually take a share.', el: 'Πληρωμές, αποδείξεις και επιστροφές. Όταν μια εφαρμογή πουλά κάτι ψηφιακό, τα stores κρατούν συνήθως ποσοστό.' } },
  { id: 'country', ask: 'needs', tag: { en: 'Many countries', el: 'Πολλές χώρες' }, label: { en: 'Work in several countries', el: 'Να δουλεύει σε πολλές χώρες' },
    means: { en: 'Languages, currencies and content that change without a new app for each country.', el: 'Γλώσσες, νομίσματα και περιεχόμενο που αλλάζουν χωρίς νέα εφαρμογή για κάθε χώρα.' } },
];

export type Who = 'anyone' | 'customers' | 'team' | 'unsure';
export const who: { id: Who; label: Text }[] = [
  { id: 'anyone', label: { en: 'Anyone', el: 'Για όλους' } },
  { id: 'customers', label: { en: 'My customers', el: 'Για τους πελάτες μου' } },
  { id: 'team', label: { en: 'My team', el: 'Για την ομάδα μου' } },
  { id: 'unsure', label: { en: 'Not sure yet', el: 'Δεν ξέρω ακόμη' } },
];

export type Stage = 'idea' | 'drawn' | 'built';
/** `next` is what I'd do before writing to me, or send along. */
export const stages: { id: Stage; label: Text; next: Text }[] = [
  { id: 'idea', label: { en: 'Just an idea', el: 'Μόνο ιδέα' },
    next: { en: 'Before any code, draw the three main screens on paper and show them to five people who’d use it.', el: 'Πριν γραφτεί κώδικας, σχεδίασε τις τρεις βασικές οθόνες σε χαρτί και δείξ’ τες σε πέντε ανθρώπους που θα το χρησιμοποιούσαν.' } },
  { id: 'drawn', label: { en: 'I have sketches or designs', el: 'Έχω σχέδια' },
    next: { en: 'Attach your sketches or designs to the email. They say more than a description.', el: 'Βάλε και τα σχέδιά σου στο email. Λένε περισσότερα από μια περιγραφή.' } },
  { id: 'built', label: { en: 'It exists and needs work', el: 'Υπάρχει ήδη και θέλει δουλειά' },
    next: { en: 'Add a link to what you have now, and the one thing that bothers you most.', el: 'Βάλε έναν σύνδεσμο για αυτό που έχεις τώρα, και το ένα πράγμα που σε ενοχλεί πιο πολύ.' } },
];

/** What to build first, and what can wait. */
export const lines = {
  look: { en: 'A good look at what you already have: what breaks, what is slow, and what is worth keeping.', el: 'Μια προσεκτική ματιά σε αυτό που έχεις ήδη: τι χαλάει, τι αργεί και τι αξίζει να μείνει.' },
  where: { en: 'One place to start: phone, browser or television. It decides more than anything else here.', el: 'Ένα μέρος για αρχή: κινητό, browser ή τηλεόραση. Κρίνει περισσότερα από όλα τα υπόλοιπα.' },
  webFirst: { en: 'The website. People can try it from a link, and you can change it the same day. My own efuel.gr and Efimereuon started this way.', el: 'Το site. Το δοκιμάζει ο καθένας με έναν σύνδεσμο, και το αλλάζεις την ίδια μέρα. Έτσι ξεκίνησαν και τα δικά μου efuel.gr και Efimereuon.' },
  webOnly: { en: 'The website, and only that. You may never need an app.', el: 'Το site, και μόνο αυτό. Ίσως να μη χρειαστείς ποτέ εφαρμογή.' },
  phoneFirst: { en: 'The phone app, since that is what people have with them.', el: 'Η εφαρμογή για κινητό, γιατί αυτό έχει ο καθένας μαζί του.' },
  phoneMaybe: { en: 'An honest question: would a website do? It costs less to change, and nobody has to install it.', el: 'Μια ειλικρινής ερώτηση: μήπως αρκεί ένα site; Αλλάζει με μικρότερο κόστος και δεν χρειάζεται εγκατάσταση.' },
  tvFirst: { en: 'The television app, tried from the sofa with a real remote.', el: 'Η εφαρμογή για την τηλεόραση, δοκιμασμένη από τον καναπέ με κανονικό τηλεχειριστήριο.' },
  live: { en: 'One source of data, checked before anyone sees it. A wrong answer is worse than none.', el: 'Μία πηγή δεδομένων, που ελέγχεται πριν τη δει κανείς. Μια λάθος απάντηση είναι χειρότερη από καμία.' },
  list: { en: 'A plain list of what’s nearby, nearest first.', el: 'Μια απλή λίστα με ό,τι είναι κοντά, με το πιο κοντινό πρώτο.' },
  media: { en: 'The player. If it stops, nothing around it matters.', el: 'Ο player. Αν σταματήσει, όλα τα υπόλοιπα δεν έχουν σημασία.' },
  remind: { en: 'One reminder that people would miss if it stopped.', el: 'Μία υπενθύμιση που θα έλειπε στον κόσμο αν σταματούσε.' },
  account: { en: 'Sign-in, because you need to know who’s who.', el: 'Σύνδεση με λογαριασμό, γιατί πρέπει να ξέρεις ποιος είναι ποιος.' },
  pay: { en: 'One way to pay, working from start to refund.', el: 'Ένας τρόπος πληρωμής, που δουλεύει από την αγορά ως την επιστροφή.' },
  phoneLater: { en: 'The phone app, once people keep coming back.', el: 'Η εφαρμογή για κινητό, όταν ο κόσμος αρχίσει να επιστρέφει.' },
  webLater: { en: 'The website version.', el: 'Η έκδοση για browser.' },
  tvLater: { en: 'The television, which needs its own screens.', el: 'Η τηλεόραση, που θέλει δικές της οθόνες.' },
  mapLater: { en: 'The map itself. The list already answers the question.', el: 'Ο ίδιος ο χάρτης. Η λίστα απαντά ήδη στην ερώτηση.' },
  remindLater: { en: 'Reminders, when there is something worth interrupting people for.', el: 'Οι υπενθυμίσεις, όταν θα υπάρχει κάτι που αξίζει να διακόψει κάποιον.' },
  accountLater: { en: 'Accounts. Let people in without one for as long as you can.', el: 'Οι λογαριασμοί. Άσε τον κόσμο να μπαίνει χωρίς, για όσο γίνεται.' },
  payLater: { en: 'Payments, after you know people want it.', el: 'Οι πληρωμές, αφού μάθεις ότι ο κόσμος το θέλει.' },
  countryLater: { en: 'The second country. Build for one, and leave room for the rest.', el: 'Η δεύτερη χώρα. Φτιάξ’ το για μία, και άφησε χώρο για τις υπόλοιπες.' },
} satisfies Record<string, Text>;
export type Line = keyof typeof lines;

/** The smallest version worth launching. */
export function plan(has: (p: Part) => boolean, who: Who | null, stage: Stage | null): { first: Line[]; later: Line[] } {
  const first: Line[] = [], later: Line[] = [], known = who === 'team' || who === 'customers';
  const phoneFirst = has('phone') && !(has('web') && !has('remind'));
  if (stage === 'built') first.push('look');
  else {
    if (phoneFirst) {
      const plain = !has('web') && !has('tv') && !has('remind') && !has('media');
      first.push(plain ? 'phoneMaybe' : 'phoneFirst');
      if (has('web')) later.push('webLater');
    } else if (has('web')) {
      first.push(has('phone') || has('tv') ? 'webFirst' : 'webOnly');
      if (has('phone')) later.push('phoneLater');
    } else first.push(has('tv') ? 'tvFirst' : 'where');
    if (has('tv') && (has('phone') || has('web'))) later.push('tvLater');
  }
  if (has('live')) first.push('live');
  if (has('map')) { first.push('list'); later.push('mapLater'); }
  if (has('media')) first.push('media');
  if (has('remind')) (phoneFirst ? first : later).push(phoneFirst ? 'remind' : 'remindLater');
  if (has('account')) (known ? first : later).push(known ? 'account' : 'accountLater');
  if (has('pay')) (who === 'customers' ? first : later).push(who === 'customers' ? 'pay' : 'payLater');
  if (has('country')) later.push('countryLater');
  return { first, later };
}

/** What my own apps have in common with an idea. Only what their case studies say. */
export const proof: { id: string; has: Part[] }[] = [
  { id: 'efuel', has: ['phone', 'web', 'live', 'map'] },
  { id: 'tv-mexico', has: ['phone', 'tv', 'media', 'remind', 'country'] },
  { id: 'greek-tv-radio', has: ['phone', 'tv', 'media', 'remind'] },
  { id: 'efimereuon', has: ['phone', 'web', 'live', 'map'] },
  { id: 'kino', has: ['phone', 'live'] },
  { id: 'roomfold', has: ['web', 'pay'] },
];

/** Up to two apps that cover the most of it between them. */
export function closest(picked: Part[]) {
  const left = new Set(picked), found: string[] = [];
  while (left.size && found.length < 2) {
    const score = (p: (typeof proof)[number]) => (found.includes(p.id) ? 0 : p.has.filter((h) => left.has(h)).length);
    const best = proof.reduce((a, b) => (score(b) > score(a) ? b : a));
    if (!score(best)) break;
    found.push(best.id);
    for (const h of best.has) left.delete(h);
  }
  return found;
}

export const ideaCopy = {
  en: {
    link: 'Got an idea?', title: 'Got an idea? See what it’s made of.',
    intro: 'Answer what you can. The web grows as you go, and you’ll see what your idea needs, what I’d build first and what can wait.',
    say: 'What’s the idea?', sayHint: 'One sentence is plenty. You can skip it.',
    who: 'Who is it for?', where: 'Where will people use it?', needs: 'What does it have to do?', stage: 'Where are you now?', many: 'Pick as many as you like',
    empty: 'Nothing on the web yet.', one: '1 thread on your web.', count: '{n} threads on your web.',
    made: 'What it’s made of', first: 'What I’d build first', later: 'What can wait', close: 'I’ve built something close', shares: 'Also has:',
    ready: 'Want to talk about it?', readyText: 'Send me your answers and I’ll write back. They’re saved with your email, and only I read them.',
    email: 'Your email', send: 'Send it to me', sending: 'Sending…', sent: 'Got it, thank you. I’ll write back to {email}.', notSent: 'That didn’t go through. Try again, or copy the text and email it to {me}.',
    copy: 'Copy the text', copied: 'Copied.', notCopied: 'That didn’t copy. The send button has the same answers.',
    hello: 'Hi Nick,', mine: 'My idea:',
  },
  el: {
    link: 'Έχεις μια ιδέα;', title: 'Έχεις μια ιδέα; Δες από τι φτιάχνεται.',
    intro: 'Απάντησε σε όσα μπορείς. Ο ιστός μεγαλώνει όσο προχωράς, και θα δεις τι χρειάζεται η ιδέα σου, τι θα έφτιαχνα πρώτα και τι μπορεί να περιμένει.',
    say: 'Ποια είναι η ιδέα;', sayHint: 'Μία πρόταση φτάνει. Μπορείς και να το προσπεράσεις.',
    who: 'Για ποιον είναι;', where: 'Πού θα το χρησιμοποιεί ο κόσμος;', needs: 'Τι πρέπει να κάνει;', stage: 'Πού βρίσκεσαι τώρα;', many: 'Διάλεξε όσα θέλεις',
    empty: 'Ο ιστός σου είναι ακόμη άδειος.', one: '1 κλωστή στον ιστό σου.', count: '{n} κλωστές στον ιστό σου.',
    made: 'Από τι φτιάχνεται', first: 'Τι θα έφτιαχνα πρώτα', later: 'Τι μπορεί να περιμένει', close: 'Έχω φτιάξει κάτι κοντινό', shares: 'Έχει κι αυτό:',
    ready: 'Θες να το συζητήσουμε;', readyText: 'Στείλε μου τις απαντήσεις σου και θα σου γράψω. Αποθηκεύονται μαζί με το email σου και τις διαβάζω μόνο εγώ.',
    email: 'Το email σου', send: 'Στείλε μου το', sending: 'Στέλνεται…', sent: 'Το έλαβα, ευχαριστώ. Θα σου απαντήσω στο {email}.', notSent: 'Δεν στάλθηκε. Δοκίμασε ξανά, ή αντίγραψε το κείμενο και στείλ’ το στο {me}.',
    copy: 'Αντιγραφή κειμένου', copied: 'Αντιγράφηκε.', notCopied: 'Δεν αντιγράφηκε. Το κουμπί αποστολής έχει τις ίδιες απαντήσεις.',
    hello: 'Γεια σου Νίκο,', mine: 'Η ιδέα μου:',
  },
};
