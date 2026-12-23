import { BirthdayChapter, MotherChapter, PrologueChapter, UniverseChapter } from './StoryChapters';
import { IfYouWereChapter, LibraryChapter } from './LibraryChapters';
import { SkyChapter } from './SkyChapter';
import { GardenChapter, OpenWhenChapter, ReasonsChapter } from './InteractiveChapters';
import { BeautyChapter, MemoriesChapter, VoiceChapter } from './GalleryChapters';
import { FinalChapter, GiftsChapter, SecretChapter } from './GiftChapters';
import type { ChapterTheme } from '../chapters';

export function ChapterContent({
  theme,
  onCloseDiary,
  onTurnPage
}: {
  theme: ChapterTheme;
  onCloseDiary: () => void;
  onTurnPage?: () => void;
}) {
  switch (theme) {
    case 'prologue':
      return <PrologueChapter />;
    case 'birthday':
      return <BirthdayChapter />;
    case 'mother':
      return <MotherChapter onTurnPage={onTurnPage} />;
    case 'universe':
      return <UniverseChapter />;
    case 'library':
      return <LibraryChapter />;
    case 'if':
      return <IfYouWereChapter />;
    case 'sky':
      return <SkyChapter />;
    case 'envelopes':
      return <OpenWhenChapter />;
    case 'garden':
      return <GardenChapter />;
    case 'reasons':
      return <ReasonsChapter />;
    case 'beauty':
      return <BeautyChapter />;
    case 'memories':
      return <MemoriesChapter />;
    case 'voice':
      return <VoiceChapter />;
    case 'gifts':
      return <GiftsChapter />;
    case 'secret':
      return <SecretChapter />;
    case 'final':
      return <FinalChapter onCloseDiary={onCloseDiary} />;
    default:
      return null;
  }
}
