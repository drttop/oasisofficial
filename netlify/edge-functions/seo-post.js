const PROJECT_ID = 'bold-course-v8chg';
const DATABASE_ID = 'app-database';
const SITE_URL = 'https://oasis46.com';
const BRAND_NAME = '오아시스 에이전시';

const ALIAS_MAP = {
  '0': 'promo-3',
  '1': 'notice-1',
  'post-1': 'notice-1',
  '4': 'post-8',
  'post-4': 'post-8',
  'post-1791016734781-bbt9': 'promo-2',
  'post-1791016351516-bgbw': 'promo-1',
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const decodeEntities = (text = '') =>
  String(text)
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, ' ');

const cleanText = (text = '') =>
  decodeEntities(String(text))
    .replace(/\[[^\]]+\]/g, ' ')
    .replace(/\*\*/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const getFieldValue = (field) => {
  if (!field || typeof field !== 'object') return undefined;
  if ('stringValue' in field) return field.stringValue;
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  if ('booleanValue' in field) return Boolean(field.booleanValue);
  if ('arrayValue' in field && Array.isArray(field.arrayValue?.values)) {
    return field.arrayValue.values.map(getFieldValue).filter((v) => v !== undefined);
  }
  return undefined;
};

async function fetchSinglePostDoc(docId, signal) {
  const apiUrl = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents/posts/${encodeURIComponent(docId)}`;
  const res = await fetch(apiUrl, { signal });
  if (res.status === 404) return { status: 404, post: null };
  if (!res.ok) return { status: res.status, post: null };
  const data = await res.json();
  if (!data || !data.fields) return { status: 404, post: null };

  const fields = data.fields;
  const isDeleted = Boolean(getFieldValue(fields.isDeleted));
  if (isDeleted) return { status: 404, post: null };

  return {
    status: 200,
    post: {
      id: String(data.name || docId).split('/').pop() || docId,
      title: getFieldValue(fields.title) || '',
      summary: getFieldValue(fields.summary) || '',
      content: getFieldValue(fields.content) || '',
      date: getFieldValue(fields.date) || '',
      category: getFieldValue(fields.category) || '매거진',
      author: getFieldValue(fields.author) || BRAND_NAME,
      thumbnail: getFieldValue(fields.thumbnail) || '',
      images: getFieldValue(fields.images) || [],
    },
  };
}

async function resolvePost(rawId) {
  const trimmed = String(rawId || '').trim();
  if (!trimmed) return { post: null, definitiveNotFound: false };

  const lower = trimmed.toLowerCase();
  const candidates = [];
  if (ALIAS_MAP[lower]) candidates.push(ALIAS_MAP[lower]);
  candidates.push(trimmed);
  if (!/^(post-|promo-|notice-)/i.test(trimmed)) {
    candidates.push(`post-${trimmed}`, `promo-${trimmed}`, `notice-${trimmed}`);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  let sawError = false;
  try {
    for (const id of [...new Set(candidates)]) {
      const result = await fetchSinglePostDoc(id, controller.signal);
      if (result.post) return { post: result.post, definitiveNotFound: false };
      if (result.status !== 404) sawError = true;
    }
    return { post: null, definitiveNotFound: !sawError };
  } catch {
    return { post: null, definitiveNotFound: false };
  } finally {
    clearTimeout(timer);
  }
}

function buildArticleBodyHtml(content = '') {
  const normalized = String(content)
    .replace(/<(?:br\s*\/?>|\/p>|\/div>|\/h[1-6]>|\/li>|\/tr>|hr\s*\/?>)/gi, '\n')
    .replace(/\[[^\]]+\]/g, '')
    .replace(/\*\*/g, '')
    .replace(/<[^>]+>/g, ' ');

  const paragraphs = decodeEntities(normalized)
    .split(/\n{1,}/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 0)
    .slice(0, 40);

  return paragraphs
    .map((p) => `          <p style="margin:0 0 14px;line-height:1.75;color:#1e293b;font-size:15px;">${escapeHtml(p)}</p>`)
    .join('\n');
}

export default async (request, context) => {
  const url = new URL(request.url);
  const rawPostId = url.searchParams.get('post') || url.searchParams.get('postId') || url.searchParams.get('p');

  if (!rawPostId) {
    return;
  }

  const [response, resolved] = await Promise.all([context.next(), resolvePost(rawPostId)]);
  const { post, definitiveNotFound } = resolved;

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  if (!post) {
    if (!definitiveNotFound) {
      return response;
    }
    let html404 = await response.text();
    html404 = html404.replace(/<meta name="robots" content="[^"]*"\s*\/?>/i, () => '<meta name="robots" content="noindex, nofollow" />');
    html404 = html404.replace(/<meta name="googlebot" content="[^"]*"\s*\/?>/i, () => '<meta name="googlebot" content="noindex, nofollow" />');
    html404 = html404.replace(/<meta name="yeti" content="[^"]*"\s*\/?>/i, () => '<meta name="yeti" content="noindex, nofollow" />');
    html404 = html404.replace(/<meta name="naverbot" content="[^"]*"\s*\/?>/i, () => '<meta name="naverbot" content="noindex, nofollow" />');
    const headers404 = new Headers(response.headers);
    headers404.set('content-type', 'text/html; charset=utf-8');
    headers404.set('x-robots-tag', 'noindex, nofollow');
    return new Response(html404, { status: 404, headers: headers404 });
  }

  let html = await response.text();

  const postUrl = `${SITE_URL}/?post=${encodeURIComponent(post.id)}`;
  const fullTitle = `${post.title || 'VIP 리포트'} | ${BRAND_NAME}`;
  const cleanDescSource = cleanText(post.summary) || cleanText(post.content);
  const fullDesc = (cleanDescSource || `${post.title} - ${BRAND_NAME}`).slice(0, 160);

  let ogImage = '';
  const candidateImg =
    (post.thumbnail && !post.thumbnail.startsWith('data:') ? post.thumbnail : '') ||
    (Array.isArray(post.images) ? post.images.find((u) => typeof u === 'string' && !u.startsWith('data:')) : '') ||
    '';
  if (typeof candidateImg === 'string' && candidateImg) {
    if (candidateImg.startsWith('/')) {
      ogImage = `${SITE_URL}${candidateImg}`;
    } else if (/^https?:\/\//i.test(candidateImg)) {
      ogImage = candidateImg;
    }
  }
  if (!ogImage) {
    const escapedId = post.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const postMapMatch = html.match(new RegExp(`'${escapedId}':\\s*\\{[\\s\\S]*?image:\\s*'([^']+)'`));
    if (postMapMatch && postMapMatch[1] && /^https?:\/\//i.test(postMapMatch[1])) {
      ogImage = postMapMatch[1];
    } else {
      ogImage = `${SITE_URL}/logo.jpg`;
    }
  }

  const safeTitle = escapeHtml(fullTitle);
  const safeDesc = escapeHtml(fullDesc);
  const safeUrl = escapeHtml(postUrl);
  const safeImg = escapeHtml(ogImage);

  html = html.replace(/<title>[\s\S]*?<\/title>/i, () => `<title>${safeTitle}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, () => `<meta name="description" content="${safeDesc}" />`);
  html = html.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, () => `<meta property="og:title" content="${safeTitle}" />`);
  html = html.replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, () => `<meta property="og:description" content="${safeDesc}" />`);
  html = html.replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, () => `<meta property="og:type" content="article" />`);
  html = html.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/i, () => `<meta property="og:url" content="${safeUrl}" />`);
  html = html.replace(/<meta property="og:image" content="[^"]*"\s*\/?>/i, () => `<meta property="og:image" content="${safeImg}" />`);
  html = html.replace(/<meta name="twitter:title" content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:title" content="${safeTitle}" />`);
  html = html.replace(/<meta name="twitter:description" content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:description" content="${safeDesc}" />`);
  html = html.replace(/<meta name="twitter:image" content="[^"]*"\s*\/?>/i, () => `<meta name="twitter:image" content="${safeImg}" />`);
  html = html.replace(/<link rel="canonical" id="canonical-url" href="[^"]*"\s*\/?>/i, () => `<link rel="canonical" id="canonical-url" href="${safeUrl}" />`);

  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(post.date) ? `${post.date}T09:00:00+09:00` : new Date().toISOString();
  const articleJsonLd = JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: BRAND_NAME,
          url: `${SITE_URL}/`,
          logo: {
            '@type': 'ImageObject',
            '@id': `${SITE_URL}/#logo`,
            url: `${SITE_URL}/logo.jpg`,
            caption: `${BRAND_NAME} 공식 로고`,
          },
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: BRAND_NAME,
          url: `${SITE_URL}/`,
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@type': 'BlogPosting',
          '@id': `${postUrl}#article`,
          headline: post.title,
          articleSection: post.category || '매거진',
          description: fullDesc,
          image: [ogImage],
          datePublished: isoDate,
          dateModified: isoDate,
          isPartOf: { '@id': `${SITE_URL}/#website` },
          author: { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: post.author || BRAND_NAME },
          publisher: { '@id': `${SITE_URL}/#organization` },
          mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
        },
      ],
    },
    null,
    2
  ).replace(/<\/script/gi, '<\\/script');

  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/i,
    () => `<script type="application/ld+json">\n${articleJsonLd}\n    </script>`
  );

  const articleBodyHtml = buildArticleBodyHtml(post.content || post.summary);
  const ssrArticleBlock = `<!-- SSR_ROOT_START -->
      <div style="min-height:100vh;background-color:#ffffff;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,system-ui,Roboto,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;">
        <header style="height:64px;background-color:#020617;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;align-items:center;justify-content:space-between;padding:0 16px;">
          <a href="${SITE_URL}/" style="display:flex;align-items:center;text-decoration:none;color:#ffffff;font-weight:800;">
            <img src="/images/oasis_header_logo.webp" alt="${BRAND_NAME}" width="160" height="34" style="height:32px;width:auto;object-fit:contain;" />
          </a>
          <a href="${SITE_URL}/#community" style="font-size:13px;font-weight:700;color:#E5B54F;text-decoration:none;">커뮤니티 전체보기</a>
        </header>
        <main style="max-width:860px;margin:0 auto;padding:36px 20px 64px;">
          <div style="font-size:13px;font-weight:700;color:#30308A;margin-bottom:10px;">${escapeHtml(post.category || '매거진')}${post.date ? ` · ${escapeHtml(post.date)}` : ''}</div>
          <h1 style="font-size:28px;font-weight:800;line-height:1.35;color:#0f172a;margin:0 0 18px;word-break:keep-all;">${escapeHtml(post.title)}</h1>
          <p style="font-size:16px;font-weight:500;line-height:1.65;color:#475569;margin:0 0 24px;">${safeDesc}</p>
          <article>
${articleBodyHtml}
          </article>
          <nav style="margin-top:36px;padding-top:20px;border-top:1px solid #e2e8f0;display:flex;gap:16px;font-size:14px;">
            <a href="${SITE_URL}/" style="color:#30308A;font-weight:700;text-decoration:none;">오아시스 에이전시 메인으로</a>
            <a href="${SITE_URL}/#community" style="color:#475569;text-decoration:none;">커뮤니티 목록</a>
          </nav>
        </main>
      </div>
      <!-- SSR_ROOT_END -->`;

  html = html.replace(/<!-- SSR_ROOT_START -->[\s\S]*?<!-- SSR_ROOT_END -->/, () => ssrArticleBlock);

  const newHeaders = new Headers(response.headers);
  newHeaders.set('content-type', 'text/html; charset=utf-8');
  newHeaders.set('cache-control', 'public, max-age=0, must-revalidate');

  return new Response(html, {
    status: response.status,
    headers: newHeaders,
  });
};
