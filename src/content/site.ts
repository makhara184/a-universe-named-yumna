import type { SiteContent } from '../types/content';
import { defaultWords } from './words';
import { defaultCharms, defaultLetters, defaultPoems, defaultThoughts, defaultUnexplained } from './library';
import { defaultIfYouWere } from './ifYouWere';
import { defaultOpenWhen } from './openWhen';
import { defaultGarden } from './garden';
import { defaultReasons } from './reasons';
import { defaultGifts } from './gifts';

const heroLetter = `Dear Yumna,

If I could collect every beautiful thing this world has to offer, I would still find myself searching for words to describe you. You are the softness that arrives without warning and makes everything feel lighter. The quiet light that turns ordinary moments into something worth keeping.

I do not know how to measure a person's worth, but I know the world is better because you are in it. You make kindness look like strength. You make beauty look like the way a person listens, hopes, and cares. You make the smallest hours feel like a gift.

So today, on your birthday, I want to give you a little of what you give everyone else: a place to feel celebrated, seen, and deeply appreciated.

Happy birthday, my beautiful Yumna. Thank you for existing.`;

const finalLetterOpening = `My dearest Yumna,

There are birthdays that simply mark the passing of a year. And then there is yours: January 16, the day the universe quietly added its favourite creation. I have been waiting for the right moment to tell you everything this letter holds, and now that you are here, I find I still do not have enough words. So let me begin with the truest one: thank you.`;

const finalLetterBody = `Thank you for being here. Thank you for every morning you wake up and choose to be yourself in a world that is often loud, hurried, and unkind. That choice is braver than you know. I admire you for it — not only on the days when you are glowing and certain, but on the days when you are tired and unsure and still find a way to keep going with your heart intact.

I admire your mind. I admire the way you think, the questions you ask, and the care you take with other people's feelings. I admire your softness most of all. It takes a particular kind of courage to stay gentle in a world that keeps telling you to harden, and you have that courage. You feel deeply, you notice everything, and you still choose tenderness. That is not weakness. That is one of the most beautiful forms of strength I have ever seen.

I am grateful for the way you make ordinary things feel beautiful. You have a gift for turning simple moments into something worth remembering. A conversation with you has warmth in it. A quiet afternoon has light in it. Even the smallest details seem to matter more when you are paying attention to them. You make life feel less like a series of days and more like something to be savoured.

I appreciate you — not only for what you give, but for who you are. I appreciate the effort you put into things nobody applauds. I appreciate the kindness you show without keeping count. I appreciate that you can be strong and soft in the same breath, serious and playful in the same conversation, certain and curious at once. You do not have to earn your place in my heart. You already have it, completely.

And I love you. I love the sound of your laugh and the way your eyes give your feelings away. I love your curious mind and your stubborn hope. I love the way you look when you are concentrating, and the way you tilt your head when you are listening, and the way you make people feel like they are the only person in the room. I love the parts of you that you keep hidden, the parts you are still learning to accept, and the parts you have not discovered yet. I love you on your brightest days and on your hardest ones. There is no version of you that I would trade.

I hope you know how much your existence matters. Not because you have to prove it, and not because you have to be anything other than exactly who you are. You matter because you are Yumna. Because you are a person made of softness and starlight, and the world is different with you in it. It is kinder. It is warmer. It is more beautiful. My little universe has never been the same since you became part of it.

So today, I hope you feel celebrated. I hope you let yourself be loved without wondering whether you deserve it. I hope you laugh until your cheeks hurt, make a wish without censoring it, and feel proud of the person you have become. I hope this year is gentle with your heart and generous with your joy. And I hope you never stop being the extraordinary person you are.

You are admired. You are appreciated. You are loved. You are celebrated. You are, and always will be, my favourite reason to look up at the sky and smile.`;

const finalLetterClosing = `Happy Birthday, Yumna.

The world celebrates you on January 16.

But I hope you never forget that you deserve to be celebrated on every ordinary day too.

With all my love.`;

export const defaultContent: SiteContent = {
  meta: {
    siteName: 'A Universe Named Yumna',
    tagline: 'If the universe had a favourite creation, I think it would be you.',
    version: 1
  },
  people: {
    herName: 'Yumna',
    herBirthday: '2005-01-16',
    herBirthTime: '6:00 AM',
    myName: 'Me',
    myBirthday: '2005-01-10',
    myBirthTime: '5:15 PM'
  },
  theme: {
    primary: '#430D25',
    secondary: '#260D1B',
    accent: '#D99BB1',
    blush: '#F4DCE5',
    gold: '#D6B477',
    ivory: '#FFF7F0'
  },
  hero: {
    title: 'Happy Birthday, My Beautiful Yumna.',
    subtitle:
      'Today is about celebrating the person whose existence makes this world a little more beautiful.',
    photoId: 'photo-portrait',
    letterTitle: 'A Letter from My Heart',
    letter: heroLetter
  },
  mother: {
    title: 'The Woman Who Made My Universe Possible.',
    subtitle:
      'Before celebrating the beautiful girl, there is someone whose existence deserves a little appreciation too.',
    letter: `To Yumna's mother,

I do not know if these words will ever reach you, and I do not need them to. I only want them written down somewhere, because some kinds of gratitude feel too large to keep quiet.

Thank you for bringing Yumna into this world.

Thank you for all the ordinary days and difficult ones, for the patience and the care, so that one day a girl with a gentle heart and a bright mind could exist. I do not know every part of that story, and I will not pretend to. But I know its result. Because of you, there is someone who makes ordinary days mean more and who makes this world feel a little softer.

She is a gift to everyone who knows her, and the very first gift was yours to give.

Thank you for her kindness. Thank you for her strength. Thank you for every small thing you taught her, and for every part of her heart that grew under your care. I have deep respect for the woman who raised her, and I am grateful beyond measure that she is here.

I hope you know, even in a small way, that your daughter is deeply cherished. Her happiness matters to me. Her heart matters to me. And so, in a quiet way, does the woman who made her existence possible.`,
    closing: 'And now, let us celebrate the girl who makes this universe feel so beautiful.',
    signature: 'With sincere gratitude'
  },
  words: defaultWords,
  library: {
    poems: defaultPoems,
    letters: defaultLetters,
    charms: defaultCharms,
    unexplained: defaultUnexplained,
    thoughts: defaultThoughts
  },
  ifYouWere: defaultIfYouWere,
  openWhen: defaultOpenWhen,
  garden: defaultGarden,
  reasons: defaultReasons,
  gifts: defaultGifts,
  albums: [
    {
      id: 'album-soft-things',
      title: 'Soft Things',
      description: 'Still lifes, quiet colours, and small beauties that feel like a deep breath.'
    },
    {
      id: 'album-night-skies',
      title: 'Night Skies',
      description: 'Stars, moons, and the hush of January evenings.'
    },
    {
      id: 'album-little-joys',
      title: 'Little Joys',
      description: 'Letters, books, petals, and other gentle things worth keeping.'
    }
  ],
  photos: [
    {
      id: 'photo-portrait',
      url: '/images/penguin-dolphin.jpg',
      caption: 'A little penguin and a dolphin, together under the same sky',
      date: '',
      note: 'The penguin and the dolphin — two names I keep especially for you.',
      albumId: 'album-little-joys',
      placeholder: false,
      beauty: true,
      favorite: true
    },
    {
      id: 'photo-rose',
      url: '/images/beauty-rose.jpg',
      caption: 'Soft as a rose, and just as easy to admire',
      date: '',
      note: 'A red rose, kept for the girl who makes everything bloom.',
      albumId: 'album-soft-things',
      placeholder: false,
      beauty: true,
      favorite: false
    },
    {
      id: 'photo-moon',
      url: '/images/beauty-moon.jpg',
      caption: 'Even the moon seems to look for you',
      date: '',
      note: 'The crescent Moon, keeping watch over the sixteenth of January.',
      albumId: 'album-night-skies',
      placeholder: false,
      beauty: true,
      favorite: false
    },
    {
      id: 'photo-letter',
      url: '/images/beauty-letter.jpg',
      caption: 'Everything I could not say out loud',
      date: '',
      note: 'A page of handwriting, like the letters tucked inside this diary.',
      albumId: 'album-little-joys',
      placeholder: false,
      beauty: false,
      favorite: false
    },
    {
      id: 'photo-garden',
      url: '/images/beauty-garden.jpg',
      caption: 'A garden that blooms the way you make rooms bloom',
      date: '',
      note: 'A whole garden of roses, because one flower was never enough.',
      albumId: 'album-soft-things',
      placeholder: false,
      beauty: true,
      favorite: false
    },
    {
      id: 'photo-stars',
      url: '/images/beauty-stars.jpg',
      caption: 'Two January stars, closer than they look',
      date: '',
      note: 'A field of stars above Orion and Canis Major.',
      albumId: 'album-night-skies',
      placeholder: false,
      beauty: true,
      favorite: false
    },
    {
      id: 'photo-books',
      url: '/images/memory-books.jpg',
      caption: 'A quiet corner for stories',
      date: '',
      note: 'Shelves of stories, waiting for someone to linger.',
      albumId: 'album-little-joys',
      placeholder: false,
      beauty: false,
      favorite: false
    },
    {
      id: 'photo-window',
      url: '/images/memory-window.jpg',
      caption: 'Winter outside, warmth within',
      date: '',
      note: 'Rain at the window, and warmth on the other side of the glass.',
      albumId: 'album-soft-things',
      placeholder: false,
      beauty: false,
      favorite: false
    },
    {
      id: 'photo-petals',
      url: '/images/memory-petals.jpg',
      caption: 'Petals, like little love notes',
      date: '',
      note: 'Dried rose petals, pressed like small memories between the pages.',
      albumId: 'album-soft-things',
      placeholder: false,
      beauty: true,
      favorite: false
    }
  ],
  timeline: [
    {
      id: 'timeline-10-jan',
      date: '2005-01-10',
      displayDate: '10 January 2005',
      title: 'My birthday',
      body: 'At 5:15 in the evening, in the middle of January, a small January soul arrived. The winter sky gained one more light, though it could not have known what it was for yet.',
      type: 'birthday',
      person: 'me'
    },
    {
      id: 'timeline-16-jan',
      date: '2005-01-16',
      displayDate: '16 January 2005',
      title: 'Yumna’s birthday',
      body: 'Six days later, at 6:00 in the morning, the sky answered with its favourite creation. The month had now given the world two reasons to celebrate — and one of them would make my heart smile a little differently.',
      type: 'birthday',
      person: 'yumna'
    }
  ],
  beauty: {
    title: 'The Beauty of You',
    subtitle: 'Not just the way you look, though the world is richer for that too. The beauty that lives in your eyes, your thoughts, your kindness, and the quiet way you make everything feel softer.',
    favouritePhotoId: 'photo-portrait',
    message: 'Every photograph here is only a small attempt to hold on to something that cannot fully be captured.'
  },
  finalLetter: {
    title: 'A Letter for the Sixteenth of January',
    opening: finalLetterOpening,
    body: finalLetterBody,
    closing: finalLetterClosing
  },
  voice: {
    title: 'There’s something I want you to hear.',
    subtitle: 'Sometimes words look beautiful on a screen, but some things deserve to be heard.',
    audioUrl: '',
    audioTitle: 'A voice note for Yumna',
    placeholderNote: 'This audio letter is still waiting for its voice. When the recording is ready, it will appear here.'
  },
  music: {
    title: 'Winter Sky',
    artist: 'A quiet ambient interlude',
    url: ''
  }
};
