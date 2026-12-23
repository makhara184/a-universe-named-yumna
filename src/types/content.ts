export type WordKind = 'flip' | 'expand' | 'reveal';

export interface WordPiece {
  id: string;
  title: string;
  category: string;
  body: string;
  kind: WordKind;
}

export interface Poem {
  id: string;
  title: string;
  subtitle: string;
  body: string;
}

export interface LoveLetter {
  id: string;
  title: string;
  subtitle: string;
  body: string;
}

export interface LibraryNote {
  id: string;
  title: string;
  body: string;
}

export interface IfYouWereItem {
  id: string;
  prompt: string;
  element: string;
  theme: 'winter' | 'rose' | 'star' | 'colour' | 'song' | 'moon' | 'dream' | 'place' | 'constellation' | 'memory';
  body: string;
}

export interface OpenWhenLetter {
  id: string;
  label: string;
  subtitle: string;
  body: string;
}

export interface GardenFlower {
  id: string;
  name: string;
  virtue: string;
  message: string;
  color: string;
  /** Photograph for this flower. Falls back to a built-in photo if an older saved flower has none. */
  image?: string;
}

export interface Reason {
  id: string;
  category: string;
  text: string;
}

export type GiftType = 'poem' | 'letter' | 'compliment' | 'photo' | 'audio' | 'mystery' | 'secret';

export interface GiftItem {
  id: string;
  title: string;
  teaser: string;
  type: GiftType;
  content: string;
}

export interface Album {
  id: string;
  title: string;
  description: string;
}

export interface Photo {
  id: string;
  url: string;
  caption: string;
  date: string;
  note: string;
  albumId: string;
  placeholder: boolean;
  beauty: boolean;
  favorite: boolean;
}

export interface TimelineMilestone {
  id: string;
  date: string;
  displayDate: string;
  title: string;
  body: string;
  type: 'birthday' | 'milestone';
  person: 'yumna' | 'me' | 'us';
}

export interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  blush: string;
  gold: string;
  ivory: string;
}

export interface MotherLetterContent {
  title: string;
  subtitle: string;
  letter: string;
  closing: string;
  signature: string;
}

export interface SiteContent {
  meta: {
    siteName: string;
    tagline: string;
    version: number;
  };
  people: {
    herName: string;
    herBirthday: string;
    herBirthTime: string;
    myName: string;
    myBirthday: string;
    myBirthTime: string;
  };
  theme: ThemeColors;
  hero: {
    title: string;
    subtitle: string;
    photoId: string;
    letterTitle: string;
    letter: string;
  };
  mother: MotherLetterContent;
  words: WordPiece[];
  library: {
    poems: Poem[];
    letters: LoveLetter[];
    charms: LibraryNote[];
    unexplained: LibraryNote[];
    thoughts: LibraryNote[];
  };
  ifYouWere: IfYouWereItem[];
  openWhen: OpenWhenLetter[];
  garden: GardenFlower[];
  reasons: Reason[];
  gifts: GiftItem[];
  albums: Album[];
  photos: Photo[];
  timeline: TimelineMilestone[];
  beauty: {
    title: string;
    subtitle: string;
    favouritePhotoId: string;
    message: string;
  };
  finalLetter: {
    title: string;
    opening: string;
    body: string;
    closing: string;
  };
  voice: {
    title: string;
    subtitle: string;
    audioUrl: string;
    audioTitle: string;
    placeholderNote: string;
  };
  music: {
    title: string;
    artist: string;
    url: string;
  };
}

/** Private data. This type is used by the server function and the admin editor only. */
export interface SecretContent {
  letterTitle: string;
  letterBody: string;
  messageTitle: string;
  messageBody: string;
  poemTitle: string;
  poemBody: string;
  surpriseTitle: string;
  surpriseBody: string;
  finalNote: string;
  privatePhotos: PrivatePhoto[];
}

export interface PrivatePhoto {
  id: string;
  path: string;
  caption: string;
}

export interface SecretPayload {
  content: SecretContent;
  photos: Array<{ id: string; caption: string; url: string }>;
}
