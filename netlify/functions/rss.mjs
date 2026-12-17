import {
  SITE_URL,
  BRAND_NAME,
  EDITORIAL_TEAM_NAME,
  decodeHtmlEntities,
  escapeXml,
  getPostSlug,
  normalizeEditorialCopy,
} from '../../src/utils/seoCore.js';

const PROJECT_ID = 'bold-course-v8chg';
const DATABASE_ID = 'app-database';

const cleanText = (text = '') =>
  normalizeEditorialCopy(
    String(text)
      .replace(/&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/\[[^\]]+\]/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );

const getFieldValue = (field) => {
  if (!field || typeof field !== 'object') return undefined;
  if ('stringValue' in field) return field.stringValue;
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  if ('booleanValue' in field) return Boolean(field.booleanValue);
  return undefined;
};

const toRfc822 = (dateStr, createdAt) => {
  if (typeof dateStr === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const parsed = new Date(`${dateStr}T09:00:00+09:00`);
    if (!Number.isNaN(parsed.getTime())) return parsed.toUTCString();
  }
  if (typeof createdAt === 'number' && createdAt > 0) {
    const parsed = new Date(createdAt);
    if (!Number.isNaN(parsed.getTime())) return parsed.toUTCString();
  }
  return new Date().toUTCString();
};

async function fetchAllPosts() {
  const posts = [];
  let pageToken = '';

  do {
    const params = new URLSearchParams();
    params.set('pageSize', '200');
    params.append('mask.fieldPaths', 'slug');
    params.append('mask.fieldPaths', 'title');
    params.append('mask.fieldPaths', 'summary');
    params.append('mask.fieldPaths', 'content');
    params.append('mask.fieldPaths', 'date');
    params.append('mask.fieldPaths', 'category');
    params.append('mask.fieldPaths', 'author');
    params.append('mask.fieldPaths', 'isDeleted');
    params.append('mask.fieldPaths', 'isExpired');
    params.append('mask.fieldPaths', 'createdAt');
    params.append('mask.fieldPaths', 'isPinned');
    if (pageToken) {
      params.set('pageToken', pageToken);
    }

    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents/posts?${params.toString()}`;
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Firestore REST error: ${res.status}`);
    }

    const data = await res.json();
    if (Array.isArray(data.documents)) {
      for (const doc of data.documents) {
        const id = String(doc.name || '').split('/').pop() || '';
        const fields = doc.fields || {};
        const slug = getFieldValue(fields.slug) || '';
        const title = normalizeEditorialCopy(getFieldValue(fields.title) || '');
        const summary = getFieldValue(fields.summary) || '';
        const content = getFieldValue(fields.content) || '';
        const date = getFieldValue(fields.date) || '';
        const category = getFieldValue(fields.category) || '매거진';
        const isDeleted = Boolean(getFieldValue(fields.isDeleted));
        const isExpired = Boolean(getFieldValue(fields.isExpired));
        const isPinned = Boolean(getFieldValue(fields.isPinned));
        const createdAt = Number(getFieldValue(fields.createdAt) || 0);

        if (!id || isDeleted || isExpired || category === '공지사항' || id.startsWith('notice-')) {
          continue;
        }

        posts.push({ id, slug, title, summary, content, date, category, isPinned, createdAt });
      }
    }

    pageToken = data.nextPageToken || '';
  } while (pageToken);

  posts.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    const dateComp = (b.date || '').localeCompare(a.date || '');
    if (dateComp !== 0) return dateComp;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  return posts;
}

export async function handler() {
  const nowUtc = new Date().toUTCString();

  try {
    const posts = await fetchAllPosts();

    const itemsXml = posts
      .map((post) => {
        const slug = getPostSlug(post);
        const link = `${SITE_URL}/magazine/${slug}/`;
        const rawDesc = cleanText(post.summary) || cleanText(post.content);
        const desc = rawDesc.slice(0, 400) || `${post.title} - ${BRAND_NAME}`;
        const pubDate = toRfc822(post.date, post.createdAt);

        return `    <item>
      <title>${escapeXml(post.title || '오아시스 VIP 리포트')}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <category>${escapeXml(post.category || '매거진')}</category>
      <author>${escapeXml(`tony530421@gmail.com (${EDITORIAL_TEAM_NAME})`)}</author>
      <dc:creator>${escapeXml(EDITORIAL_TEAM_NAME)}</dc:creator>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(desc)}</description>
    </item>`;
      })
      .join('\n');

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(BRAND_NAME)} | 필리핀 마닐라 카지노 공식 VIP 에이전시</title>
    <link>${SITE_URL}/</link>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
    <description>${escapeXml(BRAND_NAME)} - 필리핀 마닐라 및 클락 5성급 카지노 리조트 공식 VIP 에이전트 프로모션, 호텔 정보 및 여행 가이드</description>
    <language>ko</language>
    <lastBuildDate>${nowUtc}</lastBuildDate>
${itemsXml}
  </channel>
</rss>
`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
      body: rssXml,
    };
  } catch (err) {
    console.error('[Dynamic RSS] Failed to query Firestore:', err);
    const fallbackRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(BRAND_NAME)}</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(BRAND_NAME)} 공식 가이드 및 프로모션 소식</description>
    <language>ko</language>
    <lastBuildDate>${nowUtc}</lastBuildDate>
  </channel>
</rss>
`;
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
      body: fallbackRss,
    };
  }
}
