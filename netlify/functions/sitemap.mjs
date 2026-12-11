import { KNOWN_THUMBS } from './thumb-map.mjs';

const PROJECT_ID = 'bold-course-v8chg';
const DATABASE_ID = 'app-database';
const SITE_URL = 'https://oasis46.com';
const BRAND_NAME = '오아시스 에이전시';

const escapeXml = (str = '') =>
  String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const getFieldValue = (field) => {
  if (!field || typeof field !== 'object') return undefined;
  if ('stringValue' in field) return field.stringValue;
  if ('integerValue' in field) return Number(field.integerValue);
  if ('doubleValue' in field) return Number(field.doubleValue);
  if ('booleanValue' in field) return Boolean(field.booleanValue);
  return undefined;
};

async function fetchAllPostsMetadata() {
  const posts = [];
  let pageToken = '';

  do {
    const params = new URLSearchParams();
    params.set('pageSize', '200');
    params.append('mask.fieldPaths', 'title');
    params.append('mask.fieldPaths', 'date');
    params.append('mask.fieldPaths', 'category');
    params.append('mask.fieldPaths', 'thumbnail');
    params.append('mask.fieldPaths', 'isDeleted');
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
        const title = getFieldValue(fields.title) || '';
        const date = getFieldValue(fields.date) || '';
        const category = getFieldValue(fields.category) || '매거진';
        const thumbnail = getFieldValue(fields.thumbnail) || '';
        const isDeleted = Boolean(getFieldValue(fields.isDeleted));
        const isPinned = Boolean(getFieldValue(fields.isPinned));
        const createdAt = Number(getFieldValue(fields.createdAt) || 0);

        if (!id || isDeleted || category === '공지사항' || id.startsWith('notice-')) {
          continue;
        }

        posts.push({ id, title, date, category, thumbnail, isPinned, createdAt });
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

function resolveSitemapThumb(post) {
  const t = post.thumbnail || '';
  if (t.startsWith('/')) return `${SITE_URL}${t}`;
  if (/^https?:\/\//i.test(t)) return t;
  const known = KNOWN_THUMBS[post.id];
  if (known) return known.startsWith('/') ? `${SITE_URL}${known}` : known;
  return `${SITE_URL}/logo.jpg`;
}

export async function handler() {
  const todayStr = new Date().toISOString().split('T')[0];

  try {
    const posts = await fetchAllPostsMetadata();

    const postEntries = posts
      .map((post) => {
        const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(post.date) ? post.date : todayStr;
        const cleanTitle = escapeXml(post.title || '오아시스 에이전시 VIP 리포트');
        const loc = `${SITE_URL}/?post=${encodeURIComponent(post.id)}`;
        const thumbUrl = resolveSitemapThumb(post);
        return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${escapeXml(thumbUrl)}</image:loc>
      <image:title>${cleanTitle}</image:title>
    </image:image>
  </url>`;
      })
      .join('\n\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <!-- Main Home Page -->
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE_URL}/logo.jpg</image:loc>
      <image:title>${escapeXml(BRAND_NAME)} 공식 로고</image:title>
    </image:image>
  </url>

  <!-- Community Individual Posts (${posts.length} live Firestore entries) -->
${postEntries}
</urlset>
`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=300',
      },
      body: xml,
    };
  } catch (err) {
    console.error('[Dynamic Sitemap] Failed to query Firestore:', err);
    const fallbackXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
      body: fallbackXml,
    };
  }
}
