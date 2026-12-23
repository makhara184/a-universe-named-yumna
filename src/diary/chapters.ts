export type ChapterTheme =
  | 'prologue'
  | 'birthday'
  | 'mother'
  | 'universe'
  | 'library'
  | 'if'
  | 'sky'
  | 'envelopes'
  | 'garden'
  | 'reasons'
  | 'beauty'
  | 'memories'
  | 'voice'
  | 'gifts'
  | 'secret'
  | 'final';

export interface DiaryChapter {
  id: string;
  number: number;
  roman: string;
  title: string;
  pageTitle: string;
  script: string;
  lead: string;
  /** Short lines shown on the right-hand page of the diary spread. */
  notes: string[];
  /** Text on the chapter's opening button. */
  openLabel: string;
  theme: ChapterTheme;
}

export const DIARY_CHAPTERS: DiaryChapter[] = [
  {
    id: 'somewhere',
    number: 1,
    roman: 'I',
    title: 'Somewhere in the Universe',
    pageTitle: 'Somewhere in the Universe',
    script: 'before the first page turned',
    lead: 'Every story begins somewhere. This one begins with a quiet corner of the universe and a girl who made it feel new.',
    notes: [
      'Somewhere in this endless universe, there is someone who makes everything feel a little more beautiful.',
      'That someone is you, Yumna.',
      'Your story begins here.'
    ],
    openLabel: 'Begin at the beginning',
    theme: 'prologue'
  },
  {
    id: 'today-is-yours',
    number: 2,
    roman: 'II',
    title: 'Today Is Yours',
    pageTitle: 'Today Is Yours',
    script: 'the sixteenth of January',
    lead: 'Before the poems, before the stars, before all the little surprises tucked between these pages, there is one simple truth: today is about you.',
    notes: [
      'Born on 16 January 2005, at 6:00 in the morning.',
      'A birthday letter for the girl who makes ordinary days feel like something worth keeping.',
      'There is a countdown here, a letter, and a whole chapter of celebration.'
    ],
    openLabel: 'Read your birthday chapter',
    theme: 'birthday'
  },
  {
    id: 'mother',
    number: 3,
    roman: 'III',
    title: 'The Woman Who Made My Universe Possible',
    pageTitle: 'The Woman Behind My Penguin',
    script: 'a letter of gratitude, pressed between flowers',
    lead: 'Before celebrating the beautiful girl, there is someone whose existence deserves a little appreciation too.',
    notes: [
      'A quiet, handwritten thank-you to the woman who brought Yumna into this world.',
      'Only gratitude, honestly written — nothing assumed, nothing invented.',
      'This page ends with an invitation: turn it, and let the celebration begin.'
    ],
    openLabel: 'Open the flower-pressed letter',
    theme: 'mother'
  },
  {
    id: 'welcome',
    number: 4,
    roman: 'IV',
    title: 'Welcome to Your Universe',
    pageTitle: 'Welcome to Your Universe',
    script: 'a penguin, a dolphin, and a whole sky',
    lead: 'An entire universe, created for the girl who makes my little universe beautiful.',
    notes: [
      'The penguin and the dolphin are the names I keep for you.',
      'A little penguin and a gentle dolphin, tucked in as small signs of you.',
      'No story invented here — only two names, and the girl they mean.'
    ],
    openLabel: 'Step into your universe',
    theme: 'universe'
  },
  {
    id: 'library',
    number: 5,
    roman: 'V',
    title: 'The Library of Love',
    pageTitle: 'The Library of Love',
    script: 'where every feeling finds a page',
    lead: 'Warm shelves, handwritten notes, poems and letters. A whole library built from feelings that needed somewhere to live.',
    notes: [
      'Thirty small pieces of a heart, twelve poems, twelve letters, and more quiet notes.',
      'Open a spine. Read slowly. Nothing here is overdue.',
      'Every word was written for Yumna.'
    ],
    openLabel: 'Enter the library',
    theme: 'library'
  },
  {
    id: 'if-you-were',
    number: 6,
    roman: 'VI',
    title: 'If You Were…',
    pageTitle: 'If You Were…',
    script: 'ten little imaginings, one unmistakable you',
    lead: 'If you were a season, a flower, a star, a song… I have imagined you in ten different ways, and every answer sounds like home.',
    notes: [
      'Ten little imaginings, from winter to a beautiful memory.',
      'Choose a card and uncover its own original piece of writing.',
      'You are not one thing. You are every lovely thing at once.'
    ],
    openLabel: 'Turn over the first card',
    theme: 'if'
  },
  {
    id: 'sky',
    number: 7,
    roman: 'VII',
    title: 'The Sky That Witnessed Your Arrival',
    pageTitle: 'The Sky That Witnessed Your Arrival',
    script: '16 January 2005 · 6:00 AM',
    lead: 'Before the rest of the world woke up, the sky was already keeping a record. This is what the heavens were doing on the morning you arrived.',
    notes: [
      'The Moon was a waxing crescent, a little over six days old.',
      'Real photographs of the Moon, of Orion, of Taurus and of Canis Major.',
      'A night sky kept like a page from an astronomer’s journal.'
    ],
    openLabel: 'Open the astronomy journal',
    theme: 'sky'
  },
  {
    id: 'open-when',
    number: 8,
    roman: 'VIII',
    title: 'Open When…',
    pageTitle: 'Open When…',
    script: 'twelve sealed letters for the days that need them',
    lead: 'Some days need a reminder. Some nights need a friend. Twelve envelopes wait here, each sealed with wax and meant for a particular kind of moment.',
    notes: [
      'Open when you miss me. Open when you are sad. Open when you need a smile.',
      'Twelve envelopes, each holding its own letter.',
      'They never expire. Come back whenever a day asks for one.'
    ],
    openLabel: 'Choose an envelope',
    theme: 'envelopes'
  },
  {
    id: 'garden',
    number: 9,
    roman: 'IX',
    title: 'The Garden of You',
    pageTitle: 'The Garden of You',
    script: 'every flower here is a truth about you',
    lead: 'A botanical notebook that blooms after dark. Thirteen real flowers wait here, each with something gentle to say.',
    notes: [
      'Thirteen flowers, from the Rose of Beauty to the Baby’s Breath of Little Joys.',
      'Touch a bloom and let its message unfold.',
      'Every flower grows toward the light. You are the light.'
    ],
    openLabel: 'Step into the garden',
    theme: 'garden'
  },
  {
    id: 'reasons',
    number: 10,
    roman: 'X',
    title: 'A Thousand Little Reasons',
    pageTitle: 'A Thousand Little Reasons',
    script: 'why you are impossible to forget',
    lead: 'Sixty little truths to begin with, written on small notes and kept in a pocket of this diary. Press the button whenever you need one.',
    notes: [
      'Sixty original reasons across six corners of who you are.',
      '“Give me a reason” deals every reason once before any repeats.',
      'And after a thousand reasons, I would still find another.'
    ],
    openLabel: 'Ask for a reason',
    theme: 'reasons'
  },
  {
    id: 'beauty',
    number: 11,
    roman: 'XI',
    title: 'The Beauty of You',
    pageTitle: 'The Beauty of You',
    script: 'in every light, in every way',
    lead: 'Not just the way you look, though the world is richer for that too. The beauty that lives in your eyes, your thoughts, your kindness, and the quiet way you make everything softer.',
    notes: [
      'A penguin and a dolphin, held here like a favourite portrait.',
      'A gallery of photographs chosen with care.',
      'Beauty that does not fit inside a frame.'
    ],
    openLabel: 'Look closer',
    theme: 'beauty'
  },
  {
    id: 'memories',
    number: 12,
    roman: 'XII',
    title: 'Our Little Collection of Memories',
    pageTitle: 'Our Little Collection of Memories',
    script: 'a scrapbook waiting for its photographs',
    lead: 'Polaroids, paper clips, handwritten captions and a handmade scrapbook for the moments you keep. The pages are ready.',
    notes: [
      'Albums, Polaroids, dates and captions, kept like a scrapbook.',
      'Open any frame to see it full-screen.',
      'The pages are ready for every memory still to come.'
    ],
    openLabel: 'Open the scrapbook',
    theme: 'memories'
  },
  {
    id: 'voice',
    number: 13,
    roman: 'XIII',
    title: 'There’s Something I Want You to Hear',
    pageTitle: 'There’s Something I Want You to Hear',
    script: 'some words are meant to be heard',
    lead: 'A handwritten letter with a voice tucked inside. Only your real voice will ever play here.',
    notes: [
      'A private space for a voice note, left here when it is ready.',
      'Only your real voice will ever be heard.',
      'Until a recording arrives, the letter stays gently sealed.'
    ],
    openLabel: 'Hold the letter to your ear',
    theme: 'voice'
  },
  {
    id: 'gifts',
    number: 14,
    roman: 'XIV',
    title: 'Gifts That Have No Price',
    pageTitle: 'Gifts That Have No Price',
    script: 'seven little boxes, seven surprises',
    lead: 'No ribbon can hold these. No shop could sell them. Seven beautifully wrapped gifts are tucked between these pages, each with its own surprise.',
    notes: [
      'A poem, a letter, a compliment, a photograph, a voice note, a mystery, a secret.',
      'Tap a box. Watch it open. Wrap it again whenever you like.',
      'None of them can be bought. All of them were chosen for you.'
    ],
    openLabel: 'Choose a gift box',
    theme: 'gifts'
  },
  {
    id: 'secret',
    number: 15,
    roman: 'XV',
    title: 'Only You Can Open This',
    pageTitle: 'Only You Can Open This',
    script: 'some doors are found, not listed',
    lead: 'At the edge of this diary there is a small gold star that does not announce itself. Behind it sits a room protected by a secret word that only you are meant to know.',
    notes: [
      'A small gold star waits quietly at the bottom of this page.',
      'Behind it: a private room, a hidden letter, and a secret word.',
      'Find the tiny star when you are ready.'
    ],
    openLabel: 'Walk to the hidden door',
    theme: 'secret'
  },
  {
    id: 'final',
    number: 16,
    roman: 'XVI',
    title: 'The Final Surprise',
    pageTitle: 'The Final Surprise',
    script: 'there’s something I saved especially for you',
    lead: 'You have turned every page, opened every little door, and arrived at the last spread. What waits here is not a thing that fits in a box, though it was wrapped like one.',
    notes: [
      'A sealed gift, a burst of light, and one long letter written for this exact moment.',
      'This chapter stays locked until every earlier chapter has been opened.',
      'When you are ready, lift the lid.'
    ],
    openLabel: 'Approach the last page',
    theme: 'final'
  }
];

export const CHAPTER_COUNT = DIARY_CHAPTERS.length;
export const LAST_BOOK_PAGE = 1 + CHAPTER_COUNT * 2; // page 0 is the cover; pages 1..32 are chapters; page 33 is the closing leaf.
export const TOTAL_BOOK_PAGES = LAST_BOOK_PAGE + 1;

/** Which chapter owns a given physical book page? Null for cover and closing leaf. */
export function chapterIndexFromPage(page: number): number | null {
  if (page <= 0 || page >= LAST_BOOK_PAGE) return null;
  const index = Math.floor((page - 1) / 2);
  return index >= 0 && index < CHAPTER_COUNT ? index : null;
}

/** The first page of a chapter spread. Spread (1,2) is chapter 0, (3,4) is chapter 1, and so on. */
export function pageForChapter(index: number): number {
  const clamped = Math.max(0, Math.min(CHAPTER_COUNT - 1, index));
  return 1 + clamped * 2;
}

/** True only when every chapter before `index` has been opened at least once. */
export function isChapterUnlocked(index: number, explored: ReadonlySet<number>): boolean {
  if (index < 0 || index >= CHAPTER_COUNT) return false;
  for (let i = 0; i < index; i += 1) {
    if (!explored.has(i)) return false;
  }
  return true;
}
