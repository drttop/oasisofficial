export interface RebuildTriggerResult {
  ok: boolean;
  skipped?: boolean;
  rateLimited?: boolean;
  retryAfterSec?: number;
  triggeredAt?: string;
  message: string;
}

const LAST_REBUILD_STORAGE_KEY = 'oasis_last_rebuild_ts';
const CLIENT_COOLDOWN_MS = 45_000;
export const ADMIN_TOKEN_STORAGE_KEY = 'oasis_admin_token';
export const REBUILD_SECRET_STORAGE_KEY = 'oasis_rebuild_secret';

export function getRebuildCooldownRemainingSec(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = localStorage.getItem(LAST_REBUILD_STORAGE_KEY);
    if (!raw) return 0;
    const elapsed = Date.now() - Number(raw);
    if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= CLIENT_COOLDOWN_MS) {
      return 0;
    }
    return Math.max(1, Math.ceil((CLIENT_COOLDOWN_MS - elapsed) / 1000));
  } catch {
    return 0;
  }
}

async function resolveOptionalFirebaseIdToken(): Promise<string> {
  if (typeof window === 'undefined') return '';
  try {
    const appMod = await import('firebase/app');
    const apps = appMod.getApps();
    if (!apps || apps.length === 0) return '';
    const authMod = await import('firebase/auth');
    const auth = authMod.getAuth(apps[0]);
    if (auth?.currentUser) {
      return await auth.currentUser.getIdToken();
    }
  } catch {
    // Firebase Auth may not be active; fall through to CMS session headers
  }
  return '';
}

/**
 * Triggers the secure Netlify serverless function (/.netlify/functions/trigger-rebuild)
 * to rebuild static HTML, sitemap.xml, and rss.xml via NETLIFY_BUILD_HOOK_URL.
 * Never throws so post CRUD operations always succeed even if the hook is unconfigured.
 */
export async function triggerSiteRebuild(
  reason: string,
  options: { manual?: boolean } = {}
): Promise<RebuildTriggerResult> {
  const { manual = false } = options;

  if (typeof window === 'undefined') {
    return { ok: false, skipped: true, message: '서버 환경에서는 실행되지 않습니다.' };
  }

  const cooldownRemaining = getRebuildCooldownRemainingSec();
  if (cooldownRemaining > 0) {
    return {
      ok: false,
      rateLimited: true,
      retryAfterSec: cooldownRemaining,
      message: `최근 재배포 요청이 진행되었습니다. ${cooldownRemaining}초 후 다시 시도해 주세요.`,
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  try {
    const idToken = await resolveOptionalFirebaseIdToken();
    if (idToken) {
      headers['Authorization'] = `Bearer ${idToken}`;
    }

    const rebuildSecret = sessionStorage.getItem(REBUILD_SECRET_STORAGE_KEY)?.trim();
    if (rebuildSecret) {
      headers['X-Rebuild-Secret'] = rebuildSecret;
    }

    const adminToken = sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY)?.trim();
    if (adminToken) {
      headers['X-Admin-Password'] = adminToken;
    }
  } catch {
    // ignore storage access issues
  }

  try {
    const res = await fetch('/.netlify/functions/trigger-rebuild', {
      method: 'POST',
      headers,
      body: JSON.stringify({ reason, manual }),
    });

    const data = await res.json().catch(() => ({} as Partial<RebuildTriggerResult>));

    if (res.status === 404) {
      return {
        ok: false,
        skipped: true,
        message: '로컬 미리보기 환경에서는 Netlify 재빌드 엔드포인트가 비활성화되어 있습니다.',
      };
    }

    if (data?.ok) {
      try {
        localStorage.setItem(LAST_REBUILD_STORAGE_KEY, String(Date.now()));
      } catch {
        // ignore storage errors
      }
    }

    return {
      ok: Boolean(data?.ok),
      skipped: Boolean(data?.skipped),
      rateLimited: Boolean(data?.rateLimited),
      retryAfterSec: typeof data?.retryAfterSec === 'number' ? data.retryAfterSec : undefined,
      triggeredAt: data?.triggeredAt,
      message:
        data?.message ||
        (res.ok
          ? '정적 페이지 및 사이트맵 재배포 요청이 완료되었습니다.'
          : `재배포 요청에 실패했습니다 (HTTP ${res.status}).`),
    };
  } catch {
    return {
      ok: false,
      skipped: true,
      message: '재배포 서버에 연결할 수 없어 자동 재빌드를 건너뛰었습니다. 게시글 저장은 정상 완료되었습니다.',
    };
  }
}
