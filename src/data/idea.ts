import type { Text } from './projects';

/** "Got an idea?": the questions, where I'd start, and which of my apps comes closest. */
export type Part = 'phone' | 'web' | 'tv' | 'live' | 'map' | 'media' | 'remind' | 'account' | 'pay' | 'country';

/** `tag` goes on the web, `label` on the button. */
export const parts: { id: Part; ask: 'where' | 'needs'; tag: Text; label: Text }[] = [
  { id: 'phone', ask: 'where', tag: { en: 'Phone', el: 'Κινητό' }, label: { en: 'On a phone', el: 'Στο κινητό' } },
  { id: 'web', ask: 'where', tag: { en: 'Web', el: 'Web' }, label: { en: 'In a browser', el: 'Στον browser' } },
  { id: 'tv', ask: 'where', tag: { en: 'TV', el: 'Τηλεόραση' }, label: { en: 'On a television', el: 'Στην τηλεόραση' } },
  { id: 'live', ask: 'needs', tag: { en: 'Live data', el: 'Ζωντανά δεδομένα' }, label: { en: 'Show data that keeps changing', el: 'Να δείχνει δεδομένα που αλλάζουν' } },
  { id: 'map', ask: 'needs', tag: { en: 'Map', el: 'Χάρτης' }, label: { en: 'Find things nearby', el: 'Να βρίσκει κάτι κοντά μου' } },
  { id: 'media', ask: 'needs', tag: { en: 'Video and audio', el: 'Βίντεο και ήχος' }, label: { en: 'Play video or audio', el: 'Να παίζει βίντεο ή ήχο' } },
  { id: 'remind', ask: 'needs', tag: { en: 'Reminders', el: 'Υπενθυμίσεις' }, label: { en: 'Remind people', el: 'Να στέλνει υπενθυμίσεις' } },
  { id: 'account', ask: 'needs', tag: { en: 'Accounts', el: 'Λογαριασμοί' }, label: { en: 'Let people sign in', el: 'Να συνδέεσαι με λογαριασμό' } },
  { id: 'pay', ask: 'needs', tag: { en: 'Payments', el: 'Πληρωμές' }, label: { en: 'Take payments', el: 'Να δέχεται πληρωμές' } },
  { id: 'country', ask: 'needs', tag: { en: 'Many countries', el: 'Πολλές χώρες' }, label: { en: 'Work in several countries', el: 'Να δουλεύει σε πολλές χώρες' } },
];

export type Who = 'anyone' | 'customers' | 'team' | 'unsure';
export const who: { id: Who; label: Text }[] = [
  { id: 'anyone', label: { en: 'Anyone', el: 'Για όλους' } },
  { id: 'customers', label: { en: 'My customers', el: 'Για τους πελάτες μου' } },
  { id: 'team', label: { en: 'My team', el: 'Για την ομάδα μου' } },
  { id: 'unsure', label: { en: 'Not sure yet', el: 'Δεν ξέρω ακόμη' } },
];

export type Stage = 'idea' | 'drawn' | 'built';
export const stages: { id: Stage; label: Text }[] = [
  { id: 'idea', label: { en: 'Just an idea', el: 'Μόνο ιδέα' } },
  { id: 'drawn', label: { en: 'I have sketches or designs', el: 'Έχω σχέδια' } },
  { id: 'built', label: { en: 'It exists and needs work', el: 'Υπάρχει ήδη και θέλει δουλειά' } },
];

/** What to build first. */
export const lines = {
  look: { en: 'A good look at what you already have: what breaks, what is slow, and what is worth keeping.', el: 'Μια προσεκτική ματιά σε αυτό που έχεις ήδη: τι χαλάει, τι αργεί και τι αξίζει να μείνει.' },
  where: { en: 'One place to start: phone, browser or television. It decides more than anything else here.', el: 'Ένα μέρος για αρχή: κινητό, browser ή τηλεόραση. Κρίνει περισσότερα από όλα τα υπόλοιπα.' },
  webFirst: { en: 'The website. People can try it from a link, and you can change it the same day.', el: 'Το site. Το δοκιμάζει ο καθένας με έναν σύνδεσμο, και το αλλάζεις την ίδια μέρα.' },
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
} satisfies Record<string, Text>;
export type Line = keyof typeof lines;

/** Where I'd start, three steps at most. What makes or breaks it comes first. */
export function plan(has: (p: Part) => boolean, who: Who | null, stage: Stage | null): Line[] {
  const first: Line[] = [], known = who === 'team' || who === 'customers';
  const phoneFirst = has('phone') && !(has('web') && !has('remind'));
  if (stage === 'built') first.push('look');
  else if (phoneFirst) first.push(has('web') || has('tv') || has('remind') || has('media') ? 'phoneFirst' : 'phoneMaybe');
  else if (has('web')) first.push(has('phone') || has('tv') ? 'webFirst' : 'webOnly');
  else first.push(has('tv') ? 'tvFirst' : 'where');
  if (has('media')) first.push('media');
  if (has('live')) first.push('live');
  if (has('map')) first.push('list');
  if (has('pay') && who === 'customers') first.push('pay');
  if (has('account') && known) first.push('account');
  if (has('remind') && phoneFirst) first.push('remind');
  return first.slice(0, 3);
}

/** What my own apps have in common with an idea. Only what their case studies say. The first one wins a tie. */
export const proof: { id: string; has: Part[] }[] = [
  { id: 'efuel', has: ['phone', 'web', 'live', 'map'] },
  { id: 'greek-tv-radio', has: ['phone', 'tv', 'media', 'remind'] },
  { id: 'tv-mexico', has: ['phone', 'tv', 'media', 'remind', 'country'] },
  { id: 'roomfold', has: ['web', 'pay'] },
];

/** The app that covers the most of it, if any does. */
export function closest(picked: Part[]) {
  const score = (p: (typeof proof)[number]) => p.has.filter((h) => picked.includes(h)).length;
  const best = proof.reduce((a, b) => (score(b) > score(a) ? b : a));
  return score(best) ? best.id : null;
}

export const ideaCopy = {
  en: {
    link: 'Got an idea?', title: 'Got an idea? Tell me about it.',
    intro: 'Answer what you can, and I’ll show you where I’d start.',
    say: 'What’s the idea?', sayHint: 'One sentence is plenty. You can skip it.',
    who: 'Who is it for?', where: 'Where will people use it?', needs: 'What does it have to do?', stage: 'Where are you now?', many: 'Pick as many as you like',
    empty: 'Nothing on the web yet.', one: '1 thread on your web.', count: '{n} threads on your web.',
    first: 'What I’d build first', close: 'I’ve built something close',
    ready: 'Want to talk about it?', readyText: 'Send me your answers and I’ll write back. They’re saved with your email, and only I read them.',
    email: 'Your email', send: 'Send it to me', sending: 'Sending…', sent: 'Got it, thank you. I’ll write back to {email}.', notSent: 'That didn’t go through. Try again, or copy the text and email it to {me}.',
    again: 'Change something', copy: 'Copy the text', copied: 'Copied.', notCopied: 'That didn’t copy. The send button has the same answers.',
    hello: 'Hi Nick,', mine: 'My idea:',
  },
  el: {
    link: 'Έχεις μια ιδέα;', title: 'Έχεις μια ιδέα; Πες μου γι’ αυτήν.',
    intro: 'Απάντησε σε όσα μπορείς, και θα σου δείξω από πού θα ξεκινούσα.',
    say: 'Ποια είναι η ιδέα;', sayHint: 'Μία πρόταση φτάνει. Μπορείς και να το προσπεράσεις.',
    who: 'Για ποιον είναι;', where: 'Πού θα το χρησιμοποιεί ο κόσμος;', needs: 'Τι πρέπει να κάνει;', stage: 'Πού βρίσκεσαι τώρα;', many: 'Διάλεξε όσα θέλεις',
    empty: 'Ο ιστός σου είναι ακόμη άδειος.', one: '1 κλωστή στον ιστό σου.', count: '{n} κλωστές στον ιστό σου.',
    first: 'Τι θα έφτιαχνα πρώτα', close: 'Έχω φτιάξει κάτι κοντινό',
    ready: 'Θες να το συζητήσουμε;', readyText: 'Στείλε μου τις απαντήσεις σου και θα σου γράψω. Αποθηκεύονται μαζί με το email σου και τις διαβάζω μόνο εγώ.',
    email: 'Το email σου', send: 'Στείλε μου το', sending: 'Στέλνεται…', sent: 'Το έλαβα, ευχαριστώ. Θα σου απαντήσω στο {email}.', notSent: 'Δεν στάλθηκε. Δοκίμασε ξανά, ή αντίγραψε το κείμενο και στείλ’ το στο {me}.',
    again: 'Θέλω να αλλάξω κάτι', copy: 'Αντιγραφή κειμένου', copied: 'Αντιγράφηκε.', notCopied: 'Δεν αντιγράφηκε. Το κουμπί αποστολής έχει τις ίδιες απαντήσεις.',
    hello: 'Γεια σου Νίκο,', mine: 'Η ιδέα μου:',
  },
};
