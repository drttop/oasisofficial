import crypto from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const DEFAULT_PROJECT_ID = 'bold-course-v8chg';
const DEFAULT_DATABASE_ID = 'app-database';
const COOLDOWN_MS = 25_000;

let lastTriggeredAt = 0;

function getFirebaseConfig() {
  try {
    const cfgPath = resolve(process.cwd(), 'firebase-applet-config.json');
    if (existsSync(cfgPath)) {
      return JSON.parse(readFileSync(cfgPath, 'utf8'));
    }
  } catch {
    // ignore read errors in serverless runtime
  }
  return {};
}

function getHeader(headers = {}, name) {
  const lower = name.toLowerCase();
  for (const [k, v] of Object.entries(headers || {})) {
    if (String(k).toLowerCase() === lower) {
      return String(v || '');
    }
  }
  return '';
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(payload),
  };
}

async function verifyFirebaseIdToken(idToken, apiKey) {
  if (!idToken || !apiKey) return false;
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = await res.json();
    const user = Array.isArray(data?.users) ? data.users[0] : null;
    return Boolean(user && user.localId && !user.disabled);
  } catch {
    return false;
  }
}

async function verifyCmsAdminPassword(submittedPassword, projectId, databaseId) {
  if (!submittedPassword) return false;
  try {
    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(databaseId)}/documents/site_config/main?mask.fieldPaths=adminPassword`;
    const res = await fetch(docUrl);
    let expectedPassword = 'oasis1234!';
    if (res.ok) {
      const data = await res.json();
      const stored = data?.fields?.adminPassword?.stringValue;
      if (stored) {
        expectedPassword = stored;
      }
    }
    return safeEqual(submittedPassword, expectedPassword);
  } catch {
    return false;
  }
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Rebuild-Secret, X-Admin-Password',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, {
      ok: false,
      error: 'Method Not Allowed',
      message: 'POST 요청만 허용됩니다.',
    });
  }

  const headers = event.headers || {};
  const fbConfig = getFirebaseConfig();
  const projectId = process.env.FIREBASE_PROJECT_ID || fbConfig.projectId || DEFAULT_PROJECT_ID;
  const databaseId = process.env.FIREBASE_DATABASE_ID || fbConfig.firestoreDatabaseId || DEFAULT_DATABASE_ID;
  const firebaseApiKey = process.env.FIREBASE_API_KEY || fbConfig.apiKey || '';

  const authHeader = getHeader(headers, 'authorization');
  const bearerToken = authHeader.toLowerCase().startsWith('bearer ')
    ? authHeader.slice(7).trim()
    : '';
  const providedSecret = getHeader(headers, 'x-rebuild-secret').trim();
  const providedAdminPassword = getHeader(headers, 'x-admin-password').trim();
  const configuredSecret = String(process.env.REBUILD_SECRET || '').trim();

  let isAuthorized = false;

  // 1. Firebase Auth ID Token verification
  if (bearerToken) {
    isAuthorized = await verifyFirebaseIdToken(bearerToken, firebaseApiKey);
  }

  // 2. Server-side REBUILD_SECRET check (when REBUILD_SECRET env var is set)
  if (!isAuthorized && configuredSecret) {
    isAuthorized = Boolean(providedSecret && safeEqual(providedSecret, configuredSecret));
  }

  // 3. Fallback when REBUILD_SECRET is not configured: verify CMS admin password against Firestore site_config/main
  if (!isAuthorized && !configuredSecret && providedAdminPassword) {
    isAuthorized = await verifyCmsAdminPassword(providedAdminPassword, projectId, databaseId);
  }

  if (!isAuthorized) {
    return jsonResponse(401, {
      ok: false,
      error: 'Unauthorized',
      message: configuredSecret
        ? '관리자 인증(REBUILD_SECRET 또는 Firebase 토큰)이 필요합니다.'
        : '관리자 인증이 확인되지 않았습니다.',
    });
  }

  const buildHookUrl = String(process.env.NETLIFY_BUILD_HOOK_URL || '').trim();
  if (!buildHookUrl) {
    return jsonResponse(200, {
      ok: false,
      skipped: true,
      message: 'NETLIFY_BUILD_HOOK_URL 환경변수가 설정되지 않아 정적 사이트 재빌드를 건너뛰었습니다.',
    });
  }

  let parsedHookUrl;
  try {
    parsedHookUrl = new URL(buildHookUrl);
    if (parsedHookUrl.protocol !== 'https:') {
      throw new Error('Build Hook URL must use HTTPS');
    }
  } catch {
    return jsonResponse(200, {
      ok: false,
      skipped: true,
      message: 'NETLIFY_BUILD_HOOK_URL 형식이 올바르지 않아 재빌드를 건너뛰었습니다.',
    });
  }

  let body = {};
  try {
    if (event.body) {
      body = JSON.parse(event.body);
    }
  } catch {
    body = {};
  }

  const now = Date.now();
  const elapsed = now - lastTriggeredAt;
  if (lastTriggeredAt > 0 && elapsed < COOLDOWN_MS) {
    const retryAfterSec = Math.max(1, Math.ceil((COOLDOWN_MS - elapsed) / 1000));
    return jsonResponse(200, {
      ok: false,
      rateLimited: true,
      retryAfterSec,
      message: `최근 재배포 요청이 진행 중입니다. ${retryAfterSec}초 후 다시 시도해 주세요.`,
    });
  }

  const rawReason = String(body.reason || 'cms-update').replace(/[^a-zA-Z0-9._:-]/g, '').slice(0, 48);
  const triggerTitle = `Oasis CMS Rebuild (${rawReason || 'cms-update'})`;
  parsedHookUrl.searchParams.set('trigger_title', triggerTitle);

  try {
    const hookRes = await fetch(parsedHookUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trigger_title: triggerTitle }),
    });

    if (!hookRes.ok) {
      return jsonResponse(502, {
        ok: false,
        skipped: false,
        message: `Netlify Build Hook 호출이 실패했습니다 (HTTP ${hookRes.status}).`,
      });
    }

    lastTriggeredAt = now;
    return jsonResponse(200, {
      ok: true,
      skipped: false,
      triggeredAt: new Date(now).toISOString(),
      message: '정적 HTML · 사이트맵 · RSS 재빌드 및 배포 요청을 전송했습니다. (약 1~2분 소요)',
    });
  } catch (err) {
    return jsonResponse(502, {
      ok: false,
      skipped: false,
      message: `Netlify Build Hook 연결 중 오류가 발생했습니다: ${err?.message || 'Unknown error'}`,
    });
  }
}
