const RESEARCH_REPO = 'https://github.com/frenxpog1/Binisaya-Calibrated-Similarity';
const LIKOLIKO = 'https://likoliko-v3.vercel.app/';
const REVIEW_PREVIEW = 'https://confusable-drugs.vercel.app/demo.html';
const FORECAST_REPO = 'https://github.com/frenxpog1/mlbb-mpl-predictor';

export const SELECTED_WORK = [
  {
    key: 'likoliko',
    index: '01',
    name: 'Likoliko',
    tag: 'Language research / Thesis',
    label: '01 / Undergraduate research',
    metric: '25,167',
    metricLabel: 'FDA medicine names indexed',
    accent: '#f2b541',
    accentSecondary: '#6594ff',
    summary: 'Could two medicine names sound alike in Cebuano? My thesis partner and I built a pronunciation prototype and a JavaScript portal where reviewers can judge name pairs without seeing model scores.',
    primaryAction: { label: 'Research', url: RESEARCH_REPO, isCase: true },
    secondaryAction: { label: 'Prototype', url: LIKOLIKO },
    reviewAction: { label: 'Review portal', url: REVIEW_PREVIEW },
    caseUrl: LIKOLIKO,
    intro: 'Our Likoliko prototype compares possible Cebuano pronunciations. The separate JavaScript review portal lets you try rating fictional pairs or switch to an administrator’s view of the review queue. No sign-in is needed for the preview.',
    posters: 'O-COCOSDA 2026 and the AILRIC 2027 Student Research Workshop both selected our study for poster presentation.',
    prompt: 'Choose a word to see candidate spellings',
    examples: [
      ['Tape', 'teyp · tep · tip'],
      ['Coffee', 'kofi · kopi · kafi · kofe'],
      ['Paper', 'peyper · peper · piper'],
      ['Five', 'fayf · fayv · fayb · payf · payv · fayp'],
    ],
    note: 'Sample outputs from the Likoliko v3 Cebuano profile. These are possible readings, not verified pronunciations.',
    heading: 'What the reviewers found',
    text: 'We indexed 25,167 names from the Philippine FDA registry. The thesis score combines phonetic alignment, Cebuano Editex, syllable structure and stress. Reviewers saw the names without the model scores.',
    result: 'At the poster cutoff, three reviewers had assessed the same 696 pairs. The corrected Cebuano ranking put 95 majority-positive pairs in its first 100. A comparison method put 97 there. Agreement was low, so we couldn’t establish an advantage. This is a research prototype with no clinical use.',
    links: [
      ['Likoliko prototype', LIKOLIKO],
      ['Review portal', REVIEW_PREVIEW],
      ['Research & code', RESEARCH_REPO],
      ['Evaluation', `${RESEARCH_REPO}/blob/main/docs/evaluation.md`],
    ],
  },
  {
    key: 'mpl',
    index: '02',
    name: 'MPL Predictor',
    tag: 'Machine learning / Python',
    label: '02 / Forecasting',
    metric: '65.55%',
    metricLabel: 'Pre-match accuracy · 3,492 series',
    accent: '#f5ba59',
    accentSecondary: '#6594ff',
    summary: 'I peaked at 308 stars in Mobile Legends, playing multiple roles with jungle as my main. I built this model to see how often team ratings could predict the winner of a pro series before game one.',
    story: 'I’ve played over 8,700 MLBB matches and earned spots on local, national and global leaderboards with different heroes. As a jungler, I’m always trying to read the other team’s next move. That got me wondering how much I could predict before either team even picked a hero.',
    primaryAction: { label: 'Model notes', url: FORECAST_REPO, isCase: true },
    secondaryAction: { label: 'Results', url: 'https://mlbb-mpl-predictor.vercel.app/' },
    caseUrl: 'https://mlbb-mpl-predictor.vercel.app/',
    intro: 'I combined Elo with a second team rating and tested them on 3,492 series across four professional leagues. For each series, the model made its prediction using only earlier results. It picked 14 more winners than Elo alone.',
    prompt: 'Compare pre-match picks by league',
    examples: [
      ['All', '65.55% · 2,289 of 3,492 correct', 'Elo got 2,275 right. The combined model picked 14 more winners.', 65.55],
      ['PH', '66.89% · 687 of 1,027 correct', 'Elo got 694 right. The combined model picked 7 fewer winners (log loss 0.6024 vs 0.6077).', 66.89],
      ['ID', '65.24% · 749 of 1,148 correct', 'Elo got 737 right. The combined model picked 12 more winners.', 65.24],
      ['MY', '65.09% · 632 of 971 correct', 'Elo got 622 right. The combined model picked 10 more winners.', 65.09],
      ['SG', '63.87% · 221 of 346 correct', 'Elo got 222 right. The combined model picked 1 fewer winner.', 63.87],
    ],
    heading: 'When accuracy and probability disagree',
    text: 'In the Philippines, the combined model chose fewer winners but improved log loss from 0.6077 to 0.6024. Log loss accounts for how confident a prediction was. A wrong prediction at 95% costs more than a wrong one at 51%.',
    result: 'These are rolling tests on 2019–2026 development data, reused across experiments. I recorded the next evaluation plan in advance so future matches can test whether the improvement holds.',
    links: [
      ['Findings', 'https://mlbb-mpl-predictor.vercel.app/'],
      ['Source code', FORECAST_REPO],
      ['Scoreboard', `${FORECAST_REPO}/blob/main/v2/notes/SCOREBOARD.md`],
    ],
  },
  {
    key: 'piloters',
    index: '03',
    name: 'PILOTERS',
    tag: 'Web application / Supabase',
    label: '03 / Product development',
    metric: '3-Step',
    metricLabel: 'Zero-credential coaching flow',
    accent: '#6bcfff',
    accentSecondary: '#6594ff',
    summary: 'A coaching marketplace demo where players compare specialists, agree on a time and track a booking while keeping control of their accounts.',
    primaryAction: { label: 'Booking flow', url: 'https://piloters.vercel.app/', isCase: true },
    secondaryAction: { label: 'Live demo', url: 'https://piloters.vercel.app/' },
    caseUrl: 'https://piloters.vercel.app/',
    intro: 'In a coaching session, a player and a coach need to agree on what they’ll work on and when. I designed a booking flow that keeps those decisions together. The player always plays on their own account.',
    prompt: 'Explore a sample session',
    examples: [
      ['01 · Find', 'Compare coaching profiles', 'Players can start from a lane, a hero or a skill they want to improve.'],
      ['02 · Book', 'Agree on a session', 'The client picks a service and proposes a time. The coach can review the request and discuss changes.'],
      ['03 · Track', 'Keep the conversation with the booking', 'Both sides can see the session status and messages without exchanging game credentials.'],
    ],
    heading: 'Keeping the demo separate',
    text: 'The public demo uses sample profiles and a temporary booking history. You can explore the interface without arranging a real session or sending money.',
    result: 'For the separate development version, I’ve been working on authentication, availability and permissions in Supabase so each participant sees the bookings they belong to.',
    links: [
      ['Explore the demo', 'https://piloters.vercel.app/'],
    ],
  },
  {
    key: 'tinig',
    index: '04',
    name: 'Tinig Studio',
    tag: 'Audio tools / Web Audio API',
    label: '04 / Audio engineering',
    metric: '16 kHz',
    metricLabel: 'Mono 16-bit PCM WAV pipeline',
    accent: '#6ee7b7',
    accentSecondary: '#d9f99d',
    summary: 'A mobile recording studio that turns a short voice sample and a script into English or Tagalog narration.',
    primaryAction: { label: 'Audio pipeline', url: 'https://github.com/frenxpog1/tinig-studio', isCase: true },
    secondaryAction: { label: 'Open studio', url: 'https://tinig-studio-xi.vercel.app/' },
    caseUrl: 'https://tinig-studio-xi.vercel.app/',
    intro: 'A phone can record audio in a format the speech model can’t read. I built a browser workflow to check and prepare the recording before sending it for narration in English or Tagalog.',
    prompt: 'Follow a recording through the app',
    examples: [
      ['Record', '3–30 seconds', 'Record or upload a sample you have permission to use. The browser checks duration and rejects silence.'],
      ['Convert', '16 kHz · mono · 16-bit PCM', 'The Web Audio API decodes and resamples the reference. A WAV encoder prepares it for the model.'],
      ['Export', 'One continuous WAV file', 'Long scripts are split into parts. The app joins the decoded samples with a short pause between parts.'],
    ],
    heading: 'Where the voice goes',
    text: 'The browser handles conversion and playback. A shared external VoxCPM2 service generates speech after the speaker gives consent. Its availability and queue can affect the wait.',
    result: 'I built the recording, upload and playback interface with plain JavaScript, including an option to download completed audio.',
    links: [
      ['Try Tinig', 'https://tinig-studio-xi.vercel.app/'],
      ['Source code', 'https://github.com/frenxpog1/tinig-studio'],
    ],
  },
];

export const MORE_PROJECTS = [
  {
    name: 'Frenz Society',
    desc: 'Town simulation with autonomous residents',
    stack: 'Canvas',
    url: 'https://frenzsociety.vercel.app/',
    previewType: 'society',
  },
  {
    name: 'JEFF',
    desc: 'CPU scheduling simulator for our OS class',
    stack: 'TypeScript',
    url: 'https://github.com/frenxpog1/JEFF-CPU-Scheduling-Simulator',
    previewType: 'cpu',
  },
  {
    name: 'Price Tracker',
    desc: 'Price history for Philippine online stores',
    stack: 'FastAPI · React',
    url: 'https://github.com/frenxpog1/price-tracker-lazada',
    previewType: 'chart',
  },
  {
    name: 'AquarUse',
    desc: 'Laundry orders, inventory and staff roles',
    stack: 'PHP · SQL',
    url: 'https://github.com/frenxpog1/aquaruse',
    previewType: 'grid',
  },
  {
    name: 'LASA Review',
    desc: 'Blinded review workflow for our thesis',
    stack: 'Research demo',
    url: REVIEW_PREVIEW,
    previewType: 'review',
  },
];

export const STACK = [
  { group: 'Data & modeling', items: 'Python, pandas, NumPy, SQL', list: ['Python', 'pandas', 'NumPy', 'SQL'] },
  { group: 'Web development', items: 'TypeScript, React, Next.js, CSS', list: ['TypeScript', 'React', 'Next.js', 'CSS'] },
  { group: 'APIs & databases', items: 'FastAPI, Node.js, PostgreSQL, Supabase', list: ['FastAPI', 'Node.js', 'PostgreSQL', 'Supabase'] },
];

export const RUY_LOPEZ_MOVES = [
  ['e2', 'e4', '1. e4', 'Open king’s file and stake central control.'],
  ['e7', 'e5', '1… e5', 'Mirror the center before committing pieces.'],
  ['g1', 'f3', '2. Nf3', 'Develop with tempo against the e5 pawn.'],
  ['b8', 'c6', '2… Nc6', 'Defend e5 while contesting d4.'],
  ['f1', 'b5', '3. Bb5', 'Ruy Lopez: apply indirect pressure to the defender.'],
  ['a7', 'a6', '3… a6', 'Morphy Defense: ask the bishop’s intention immediately.'],
  ['b5', 'a4', '4. Ba4', 'Keep the diagonal tension alive without trading early.'],
  ['g8', 'f6', '4… Nf6', 'Counter-attack e4 rather than playing passively.'],
];

export function computeBoardState(halfMove) {
  const board = Array.from('rnbqkbnrpppppppp' + ' '.repeat(32) + 'PPPPPPPPRNBQKBNR');
  const sq = (s) => (8 - Number(s[1])) * 8 + s.charCodeAt(0) - 97;
  let from = -1;
  let to = -1;
  for (const move of RUY_LOPEZ_MOVES.slice(0, halfMove)) {
    from = sq(move[0]);
    to = sq(move[1]);
    board[to] = board[from];
    board[from] = ' ';
  }
  return { board, from, to };
}

export function startManilaClock(el) {
  if (!el) return () => {};
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const update = () => {
    el.textContent = `${fmt.format(new Date())} PHT`;
  };
  update();
  const id = setInterval(update, 1000);
  return () => clearInterval(id);
}
