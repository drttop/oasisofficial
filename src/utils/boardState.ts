export type BoardKey = 'community' | 'home-community' | 'promotion' | 'home-promotion';

export interface SavedBoardState {
  page: number;
  category?: string;
  search?: string;
  scrollY?: number;
  restoreScroll?: boolean;
}

const ORIGIN_KEY = 'oasis_post_origin';

function getStorageKey(board: BoardKey): string {
  return `oasis_board_state_${board}`;
}

export function saveBoardState(board: BoardKey, state: SavedBoardState): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(getStorageKey(board), JSON.stringify(state));
  } catch {}
}

export function loadBoardState(board: BoardKey): SavedBoardState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(getStorageKey(board));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const page = Number(parsed.page);
    return {
      page: Number.isFinite(page) && page >= 1 ? Math.floor(page) : 1,
      category: typeof parsed.category === 'string' ? parsed.category : undefined,
      search: typeof parsed.search === 'string' ? parsed.search : undefined,
      scrollY: typeof parsed.scrollY === 'number' && parsed.scrollY >= 0 ? parsed.scrollY : undefined,
      restoreScroll: Boolean(parsed.restoreScroll),
    };
  } catch {
    return null;
  }
}

export function clearBoardState(board: BoardKey): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(getStorageKey(board));
  } catch {}
}

export function consumeBoardRestoreScroll(board: BoardKey): { shouldRestore: boolean; scrollY?: number } {
  const saved = loadBoardState(board);
  if (!saved || !saved.restoreScroll) {
    return { shouldRestore: false };
  }
  saveBoardState(board, { ...saved, restoreScroll: false });
  return { shouldRestore: true, scrollY: saved.scrollY };
}

export function hasBoardRestoreScroll(board: BoardKey): boolean {
  return Boolean(loadBoardState(board)?.restoreScroll);
}

const ALL_BOARDS: BoardKey[] = ['community', 'home-community', 'promotion', 'home-promotion'];

export function setPostOriginBoard(board: BoardKey): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(ORIGIN_KEY, board);
    for (const key of ALL_BOARDS) {
      if (key === board) continue;
      const existing = loadBoardState(key);
      if (existing?.restoreScroll) {
        saveBoardState(key, { ...existing, restoreScroll: false });
      }
    }
  } catch {}
}

export function getPostOriginBoard(): BoardKey | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = sessionStorage.getItem(ORIGIN_KEY);
    if (
      val === 'community' ||
      val === 'home-community' ||
      val === 'promotion' ||
      val === 'home-promotion'
    ) {
      return val;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPostOriginBoard(): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(ORIGIN_KEY);
  } catch {}
}
