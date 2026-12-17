import { KNOWN_THUMBS } from './thumb-map.mjs';
import {
  SITE_URL,
  BRAND_NAME,
  RESORT_SLUGS,
  RESORT_ROUTE_META,
  escapeXml,
  extractFirstContentImage,
  getPostSlug,
  normalizeEditorialCopy,
} from '../../src/utils/seoCore.js';

const PROJECT_ID = 'bold-course-v8chg';
const DATABASE_ID = 'app-database';

const isUsableImageUrl = (u) =>
  typeof u === 'string' && u.trim().length > 0 && !u.trim().startsWith('data:') && !/pstatic\.net/i.test(u);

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

async function fetchAllPostsMetadata() {
  const posts = [];
  let pageToken = '';

  do {
    const params = new URLSearchParams();
    params.set('pageSize', '200');
    params.append('mask.fieldPaths', 'slug');
    params.append('mask.fieldPaths', 'title');
    params.append('mask.fieldPaths', 'date');
    params.append('mask.fieldPaths', 'category');
    params.append('mask.fieldPaths', 'thumbnail');
    params.append('mask.fieldPaths', 'images');
    params.append('mask.fieldPaths', 'content');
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
        const date = getFieldValue(fields.date) || '';
        const category = getFieldValue(fields.category) || '매거진';
        const thumbnail = getFieldValue(fields.thumbnail) || '';
        const images = getFieldValue(fields.images) || [];
        const content = getFieldValue(fields.content) || '';
        const isDeleted = Boolean(getFieldValue(fields.isDeleted));
        const isExpired = Boolean(getFieldValue(fields.isExpired));
        const isPinned = Boolean(getFieldValue(fields.isPinned));
        const createdAt = Number(getFieldValue(fields.createdAt) || 0);

        if (!id || isDeleted || isExpired || category === '공지사항' || id.startsWith('notice-')) {
          continue;
        }

        posts.push({ id, slug, title, date, category, thumbnail, images, content, isPinned, createdAt });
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
  if (isUsableImageUrl(post.thumbnail)) {
    return post.thumbnail.startsWith('/') ? `${SITE_URL}${post.thumbnail}` : post.thumbnail;
  }
  const validImg = Array.isArray(post.images) ? post.images.find(isUsableImageUrl) : '';
  if (validImg) {
    return validImg.startsWith('/') ? `${SITE_URL}${validImg}` : validImg;
  }
  const known = KNOWN_THUMBS[post.id];
  if (known) {
    return known.startsWith('/') ? `${SITE_URL}${known}` : known;
  }
  const contentImg = extractFirstContentImage(post.content || '');
  if (contentImg) {
    return contentImg.startsWith('/') ? `${SITE_URL}${contentImg}` : contentImg;
  }
  return `${SITE_URL}/logo.jpg`;
}

export async function handler() {
  const todayStr = new Date().toISOString().split('T')[0];

  const resortEntries = RESORT_SLUGS.map((slug) => {
    const meta = RESORT_ROUTE_META[slug];
    return `  <url>\n    <loc>${SITE_URL}/resorts/${slug}/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.9</priority>\n    <image:image>\n      <image:loc>${SITE_URL}${meta.image}</image:loc>\n      <image:title>${escapeXml(meta.name)}</image:title>\n    </image:image>\n  </url>`;
  }).join('\n\n');

  const staticEntries = [
    { path: '/promotions/', changefreq: 'daily', priority: '0.9' },
    { path: '/concierge/', changefreq: 'weekly', priority: '0.85' },
    { path: '/about/', changefreq: 'monthly', priority: '0.8' },
    { path: '/community/', changefreq: 'daily', priority: '0.9' },
    { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms/', changefreq: 'yearly', priority: '0.3' },
  ]
    .map(
      (p) =>
        `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
    )
    .join('\n\n');

  try {
    const posts = await fetchAllPostsMetadata();

    const postEntries = posts
      .map((post) => {
        const lastmod = /^\d{4}-\d{2}-\d{2}$/.test(post.date) ? post.date : todayStr;
        const cleanTitle = escapeXml(post.title || '오아시스 에이전시 VIP 리포트');
        const slug = getPostSlug(post);
        const loc = `${SITE_URL}/magazine/${slug}/`;
        const thumbUrl = resolveSitemapThumb(post);
        return `  <url>\n    <loc>${escapeXml(loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n    <image:image>\n      <image:loc>${escapeXml(thumbUrl)}</image:loc>\n      <image:title>${cleanTitle}</image:title>\n    </image:image>\n  </url>`;
      })
      .join('\n\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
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

${resortEntries}

${staticEntries}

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
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>

${resortEntries}

${staticEntries}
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
