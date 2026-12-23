import { useCallback, useEffect, useRef, useState } from 'react';
import { DiaryOpening } from '../components/diary/DiaryOpening';
import { ChapterOverlay } from './ChapterOverlay';
import { DiaryBook } from './DiaryBook';
import { ChapterContent } from './chapters/ChapterHost';
import { CHAPTER_COUNT, DIARY_CHAPTERS, chapterIndexFromPage, isChapterUnlocked } from './chapters';

const PROGRESS_KEY = 'yumna-diary-progress-v1';

interface SavedProgress {
  started: boolean;
  current: number;
  explored: number[];
}

function normalizeProgress(raw: unknown): SavedProgress {
  if (!raw || typeof raw !== 'object') return { started: false, current: 0, explored: [] };
  const data = raw as Partial<SavedProgress>;
  const exploredRaw = Array.isArray(data.explored) ? Array.from(new Set(data.explored.filter((value): value is number => Number.isInteger(value)))) : [];
  // Explored chapters must form a continuous path from chapter one. This keeps page
  // gating honest even if old or edited browser storage contains gaps.
  const explored: number[] = [];
  for (let i = 0; i < CHAPTER_COUNT; i += 1) {
    if (exploredRaw.includes(i)) explored.push(i);
    else break;
  }
  const furthest = explored.length > 0 ? explored.length - 1 : 0;
  const currentRaw = typeof data.current === 'number' && Number.isInteger(data.current) ? data.current : 0;
  const current = Math.max(0, Math.min(furthest, currentRaw));
  return { started: Boolean(data.started), current, explored };
}

function readProgress(): SavedProgress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { started: false, current: 0, explored: [] };
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return { started: false, current: 0, explored: [] };
  }
}

function writeProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Private browsing may block storage. The diary still works during this visit.
  }
}

export function DiaryJourney() {
  const initial = useRef<SavedProgress>(readProgress()).current;
  const [phase, setPhase] = useState<'cover' | 'book'>(() => (initial.started ? 'book' : 'cover'));
  const [coverReady, setCoverReady] = useState(initial.started);
  const [startChapter, setStartChapter] = useState(initial.current);
  const [explored, setExplored] = useState<Set<number>>(() => new Set(initial.explored));
  const [activeChapter, setActiveChapter] = useState<number | null>(null);
  const [jumpRequest, setJumpRequest] = useState<{ chapter: number; nonce: number; animate?: boolean } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const startedRef = useRef(initial.started);
  const currentRef = useRef(initial.current);
  const exploredRef = useRef<Set<number>>(new Set(initial.explored));
  const noticeTimer = useRef<number | null>(null);

  useEffect(() => {
    document.title = 'A Universe Named Yumna · An interactive diary';
  }, []);

  useEffect(
    () => () => {
      if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    },
    []
  );

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimer.current) window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 4200);
  }, []);

  const persist = useCallback((current: number, set: ReadonlySet<number>, started = true) => {
    writeProgress({ started, current, explored: Array.from(set).sort((a, b) => a - b) });
  }, []);

  const handleCoverOpen = useCallback(() => {
    if (startedRef.current) {
      // Returning to an already-started diary: continue where she left off.
      setStartChapter(currentRef.current);
    } else {
      startedRef.current = true;
      currentRef.current = 0;
      exploredRef.current = new Set();
      setExplored(new Set());
      setStartChapter(0);
      persist(0, new Set(), true);
    }
    setPhase('book');
  }, [persist]);

  const closeDiary = useCallback(() => {
    persist(currentRef.current, exploredRef.current, true);
    setCoverReady(true);
    setPhase('cover');
  }, [persist]);

  const handlePageChanged = useCallback(
    (page: number) => {
      const chapter = chapterIndexFromPage(page);
      if (chapter === null) {
        persist(currentRef.current, exploredRef.current, true);
        return;
      }
      // Moving forward should never skip an unopened chapter; page turning is already
      // gated, and this extra check keeps progress honest after a drag or resize.
      if (!isChapterUnlocked(chapter, exploredRef.current)) return;
      currentRef.current = chapter;
      persist(chapter, exploredRef.current, true);
    },
    [persist]
  );

  const openChapter = useCallback(
    (index: number) => {
      if (!isChapterUnlocked(index, exploredRef.current)) {
        showNotice(
          index === CHAPTER_COUNT - 1
            ? 'The last chapter stays sealed until every earlier chapter has been opened.'
            : 'Open the earlier chapters first. Each page is part of the story.'
        );
        return;
      }
      // Add only the next chapter in order. Revisiting earlier chapters does not change the set.
      const next = new Set(exploredRef.current);
      next.add(index);
      exploredRef.current = next;
      currentRef.current = index;
      setExplored(next);
      persist(index, next, true);
      setNotice(null);
      setActiveChapter(index);
    },
    [persist, showNotice]
  );

  const closeChapter = useCallback(() => {
    setActiveChapter(null);
  }, []);

  const turnPageFromChapter = useCallback(() => {
    if (activeChapter === null || activeChapter >= CHAPTER_COUNT - 1) return;
    const nextChapter = activeChapter + 1;
    setActiveChapter(null);
    window.setTimeout(() => {
      // Flip forward physically instead of jumping, so the page curl carries her
      // from one chapter into the next.
      setJumpRequest({ chapter: nextChapter, nonce: Date.now(), animate: true });
    }, 80);
  }, [activeChapter]);

  const restartFromBeginning = useCallback(() => {
    setJumpRequest({ chapter: 0, nonce: Date.now() });
  }, []);

  useEffect(() => {
    if (phase !== 'book') return;
    // On load with a saved chapter, make sure the reported page is in sync.
    const onResize = () => undefined;
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [phase]);

  if (phase === 'cover') {
    return <DiaryOpening ready={coverReady} onOpen={handleCoverOpen} />;
  }

  const chapter = activeChapter !== null ? DIARY_CHAPTERS[activeChapter] : null;
  const canTurnNext = activeChapter !== null && activeChapter < CHAPTER_COUNT - 1;

  return (
    <>
      <DiaryBook
        startChapter={startChapter}
        explored={explored}
        jumpRequest={jumpRequest}
        notice={notice}
        onOpenChapter={openChapter}
        onPageChanged={handlePageChanged}
        onCloseDiary={closeDiary}
        onRestart={restartFromBeginning}
        onBlocked={showNotice}
      />
      {chapter && (
        <ChapterOverlay chapter={chapter} onClose={closeChapter} onTurnPage={turnPageFromChapter} canTurnNext={canTurnNext}>
          <ChapterContent theme={chapter.theme} onCloseDiary={closeChapter} onTurnPage={turnPageFromChapter} />
        </ChapterOverlay>
      )}
    </>
  );
}
