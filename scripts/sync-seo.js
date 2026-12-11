import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';

const rootDir = process.cwd();
const configPath = resolve(rootDir, 'firebase-applet-config.json');
const indexHtmlPath = resolve(rootDir, 'index.html');
const sitemapPath = resolve(rootDir, 'public/sitemap.xml');

async function syncSEO() {
  console.log('🔄 Starting SEO & Sitemap Synchronization with Firestore...');

  let posts = [];
  let siteConfig = null;

  if (existsSync(configPath)) {
    try {
      const config = JSON.parse(readFileSync(configPath, 'utf8'));
      const app = initializeApp(config);
      const db = config.firestoreDatabaseId ? getFirestore(app, config.firestoreDatabaseId) : getFirestore(app);

      // 1. Fetch site_config
      const configDoc = await getDoc(doc(db, 'site_config', 'main'));
      if (configDoc.exists()) {
        siteConfig = configDoc.data();
        console.log(`✅ Loaded siteConfig from Firestore. SEO Title: "${siteConfig.seoTitle || siteConfig.siteName}"`);
      }

      // 2. Fetch all posts
      const postsSnap = await getDocs(collection(db, 'posts'));
      posts = postsSnap.docs.map((d) => ({ ...d.data(), id: d.id }));
      console.log(`✅ Loaded ${posts.length} posts from Firestore.`);
    } catch (err) {
      console.warn('⚠️ Could not fetch from Firestore, falling back to local defaults:', err.message);
    }
  }

  // Helper to load fallback initialPosts from initialData.ts
  const loadFallbackPosts = () => {
    try {
      const tsPath = resolve(rootDir, 'src/data/initialData.ts');
      if (!existsSync(tsPath)) return [];
      const ts = readFileSync(tsPath, 'utf8');
      const start = ts.indexOf('export const initialPosts: PostItem[] = [');
      const end = ts.indexOf('export const initialFAQs: FAQItem[]');
      if (start !== -1 && end !== -1) {
        const snippet = ts.substring(start + 'export const initialPosts: PostItem[] = '.length, end).trim();
        const cleaned = snippet.replace(/;\s*$/, '');
        return eval(cleaned);
      }
    } catch (e) {
      console.warn('⚠️ Could not load local initialPosts fallback:', e.message);
    }
    return [];
  };

  if (posts.length === 0) {
    posts = loadFallbackPosts();
    console.log(`ℹ️ Using ${posts.length} local posts from initialData.ts as fallback.`);
  }

  // Deduplicate strictly by post ID & filter isDeleted
  const seenIds = new Set();
  const cleanPosts = [];
  for (const p of posts) {
    if (p.isDeleted) continue;
    if (!p.id || seenIds.has(p.id)) continue;
    seenIds.add(p.id);
    cleanPosts.push(p);
  }

  cleanPosts.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    const dateComp = (b.date || '').localeCompare(a.date || '');
    if (dateComp !== 0) return dateComp;
    return (b.createdAt || 0) - (a.createdAt || 0);
  });

  posts = cleanPosts;
  console.log(`✅ Final clean deduplicated posts count: ${posts.length}`);

  if (posts.length === 0) {
    console.log('ℹ️ No posts found. Skipping static update.');
    return;
  }

  const cleanSnippet = (text) => {
    if (!text) return '';
    return String(text)
      .replace(/&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&#x27;/gi, "'")
      .replace(/&nbsp;/gi, ' ')
      .replace(/\[[^\]]+\]/g, ' ')
      .replace(/\*\*/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const targetSiteName = (siteConfig && siteConfig.siteName) || '오아시스 에이전시';

  // 1. Generate postMap dictionary for index.html inline script with aliases
  const postMapObj = {};
  for (const post of posts) {
    const title = `${(post.title || '').replace(/'/g, "\\'")} | ${targetSiteName}`;
    let rawSummary = cleanSnippet(post.summary);
    if (rawSummary.length < 50 && post.content) {
      const cleanContent = cleanSnippet(post.content);
      rawSummary = (rawSummary ? `${rawSummary} - ` : '') + cleanContent;
    }
    const cleanDesc = rawSummary.slice(0, 160).replace(/'/g, "\\'");
    
    // Resolve full image URL (Must be a clean HTTP/HTTPS URL, never embed base64 into index.html)
    let postImg = post.thumbnail;
    if (postImg && postImg.startsWith('data:')) {
      const thumbFile = `post_${post.id}_thumb.webp`;
      const directThumb = `${post.id}_thumb.webp`;
      if (existsSync(resolve(rootDir, `public/images/posts/${thumbFile}`))) {
        postImg = `https://oasis46.com/images/posts/${thumbFile}`;
      } else if (existsSync(resolve(rootDir, `public/images/posts/${directThumb}`))) {
        postImg = `https://oasis46.com/images/posts/${directThumb}`;
      } else {
        postImg = 'https://oasis46.com/logo.jpg';
      }
    } else if (postImg && postImg.startsWith('/')) {
      postImg = 'https://oasis46.com' + postImg;
    } else if (!postImg || !postImg.startsWith('http')) {
      if (post.images && post.images.length > 0 && typeof post.images[0] === 'string' && !post.images[0].startsWith('data:')) {
        postImg = post.images[0].startsWith('/') ? 'https://oasis46.com' + post.images[0] : post.images[0];
      } else {
        const thumbFile = `post_${post.id}_thumb.webp`;
        if (existsSync(resolve(rootDir, `public/images/posts/${thumbFile}`))) {
          postImg = `https://oasis46.com/images/posts/${thumbFile}`;
        } else {
          postImg = 'https://oasis46.com/logo.jpg';
        }
      }
    }

    // Primary ID
    postMapObj[post.id] = { title, desc: cleanDesc, image: postImg };

    // Numeric alias (e.g. 'post-2' -> '2')
    if (post.id.startsWith('post-')) {
      const numPart = post.id.replace('post-', '');
      if (numPart && !postMapObj[numPart]) {
        postMapObj[numPart] = { title, desc: cleanDesc, image: postImg };
      }
    }
  }

  // Legacy URL aliases crawled by Google in past sitemaps
  if (postMapObj['notice-1']) {
    postMapObj['post-1'] = postMapObj['notice-1'];
    postMapObj['1'] = postMapObj['notice-1'];
  }
  if (postMapObj['promo-1']) {
    postMapObj['post-1791016351516-bgbw'] = postMapObj['promo-1'];
  }
  if (postMapObj['promo-2']) {
    postMapObj['post-1791016734781-bbt9'] = postMapObj['promo-2'];
  }
  if (postMapObj['promo-3']) {
    postMapObj['0'] = postMapObj['promo-3'];
  }
  if (postMapObj['post-8']) {
    postMapObj['4'] = postMapObj['post-8'];
    postMapObj['post-4'] = postMapObj['post-8'];
  }
  if (postMapObj['notice-2']) {
    postMapObj['notice-2'] = postMapObj['notice-2'];
  }

  const postMapEntries = Object.entries(postMapObj).map(([id, data]) => {
    return `              '${id}': {\n                title: '${data.title}',\n                desc: '${data.desc}',\n                image: '${data.image || 'https://oasis46.com/logo.jpg'}'\n              }`;
  }).join(',\n');

  const escapeHtml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  const escapeXml = (str = '') =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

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

  const indexablePosts = posts.filter((p) => p.category !== '공지사항' && !String(p.id).startsWith('notice-'));

  // 2. Generate visible semantic articles inside #root for non-JS crawlers (Naver Yeti, etc.)
  const ssrArticles = indexablePosts.map((post) => {
    let rawSummary = cleanSnippet(post.summary);
    if (rawSummary.length < 60 && post.content) {
      const cleanContent = cleanSnippet(post.content);
      rawSummary = (rawSummary ? `${rawSummary} - ` : '') + cleanContent;
    }
    const cleanDesc = escapeHtml(rawSummary.slice(0, 200));
    const safeTitle = escapeHtml(post.title || 'VIP 리포트');
    return `          <article style="margin-bottom:20px;">\n            <h3 style="font-size:16px;font-weight:700;margin:0 0 6px;"><a href="https://oasis46.com/?post=${encodeURIComponent(post.id)}" style="color:#30308A;">${safeTitle}</a></h3>\n            <p style="font-size:14px;line-height:1.6;color:#475569;margin:0;">${cleanDesc}</p>\n          </article>`;
  }).join('\n');

  // 3. Update index.html
  if (existsSync(indexHtmlPath)) {
    let indexHtml = readFileSync(indexHtmlPath, 'utf8');

    // Update postMap in index.html
    const postMapRegex = /var postMap = \{[\s\S]*?\};/;
    const newPostMap = `var postMap = {\n${postMapEntries}\n            };`;
    if (postMapRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(postMapRegex, () => newPostMap);
    }

    // Update visible #root semantic SSR block (H2/H3/articles, keeping single H1 in hero shell)
    const ssrContentRegex = /<!-- SSR_DYNAMIC_CONTENT_START -->[\s\S]*?<!-- SSR_DYNAMIC_CONTENT_END -->/;
    const newSsrContent = `<!-- SSR_DYNAMIC_CONTENT_START -->
        <section style="margin-bottom:36px;">
          <h2 style="font-size:22px;font-weight:800;margin:0 0 12px;color:#0f172a;">${escapeHtml(targetSiteName)} — 필리핀 마닐라·클락 5성급 리조트 공식 VIP 에이전시</h2>
          <p style="font-size:15px;line-height:1.7;color:#334155;margin:0 0 12px;">${escapeHtml(targetSiteName)}는 필리핀 마닐라 엔터테인먼트 시티(오카다 마닐라, 솔레어 리조트, 시티오브드림즈 COD, 뉴포트 월드 리조트) 및 클락(한 카지노, 디하이츠, 로이스) 공식 VIP 컨시어지 서비스를 제공합니다.</p>
          <p style="font-size:15px;line-height:1.7;color:#334155;margin:0;">13년 현지 직영 운영 경험을 바탕으로 5성급 스위트룸 프리룸 지원, 공항 VIP 패스트트랙 입국 의전, 전용 리무진 픽업 및 24시간 한국인 1:1 전담 케어를 안내합니다.</p>
        </section>
        <section style="margin-bottom:36px;">
          <h2 style="font-size:20px;font-weight:700;margin:0 0 16px;color:#0f172a;">주요 제휴 리조트 및 VIP 가이드</h2>
          <ul style="padding-left:20px;margin:0;line-height:1.8;color:#334155;font-size:14px;">
            <li>오카다 마닐라 (Okada Manila) — 마닐라 베이 최대 규모 복합 리조트 및 스위트룸 프리룸 지원</li>
            <li>솔레어 리조트 (Solaire Resort &amp; Casino) — 베이타워·스카이타워 VIP 객실 및 전용 라운지</li>
            <li>시티오브드림즈 (City of Dreams Manila) — 누와·노부·하얏트 5성급 호텔 제휴</li>
            <li>뉴포트 월드 리조트 &amp; 클락 한 카지노 — 공항 직결 호텔 및 프라이빗 VIP 살롱</li>
          </ul>
        </section>
        <section>
          <h2 style="font-size:20px;font-weight:700;margin:0 0 16px;color:#0f172a;">커뮤니티 매거진 및 VIP 프로모션 안내 (${indexablePosts.length}건)</h2>
${ssrArticles}
        </section>
        <!-- SSR_DYNAMIC_CONTENT_END -->`;
    if (ssrContentRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(ssrContentRegex, () => newSsrContent);
    }

    // Keep noscript concise (no duplicated articles twice in HTML)
    const noscriptRegex = /<noscript id="seo-crawlable-fallback">[\s\S]*?<\/noscript>/;
    const newNoscript = `<noscript id="seo-crawlable-fallback">\n      <div style="padding:16px;text-align:center;font-family:sans-serif;color:#334155;">\n        <p>${escapeHtml(targetSiteName)} 공식 웹사이트입니다. 원활한 서비스 이용을 위해 브라우저에서 JavaScript를 활성화해 주세요.</p>\n      </div>\n    </noscript>`;
    if (noscriptRegex.test(indexHtml)) {
      indexHtml = indexHtml.replace(noscriptRegex, () => newNoscript);
    }

    // Ensure site name meta tags match targetSiteName
    const safeBrand = escapeHtml(targetSiteName);
    indexHtml = indexHtml.replace(/<meta property="og:site_name" content=".*?" \/>/, () => `<meta property="og:site_name" content="${safeBrand}" />`);
    indexHtml = indexHtml.replace(/<meta name="application-name" content=".*?" \/>/, () => `<meta name="application-name" content="${safeBrand}" />`);
    indexHtml = indexHtml.replace(/<meta name="apple-mobile-web-app-title" content=".*?" \/>/, () => `<meta name="apple-mobile-web-app-title" content="${safeBrand}" />`);

    // If siteConfig has a custom seoTitle/seoDescription, ensure fallback & twitter tags in index.html are also updated
    if (siteConfig && siteConfig.seoTitle) {
      const safeSeoTitle = escapeHtml(siteConfig.seoTitle);
      indexHtml = indexHtml.replace(/<title>.*?<\/title>/, () => `<title>${safeSeoTitle}</title>`);
      indexHtml = indexHtml.replace(/<meta property="og:title" content=".*?" \/>/, () => `<meta property="og:title" content="${safeSeoTitle}" />`);
      indexHtml = indexHtml.replace(/<meta name="twitter:title" content=".*?" \/>/, () => `<meta name="twitter:title" content="${safeSeoTitle}" />`);
    }

    if (siteConfig && siteConfig.seoDescription) {
      const safeSeoDesc = escapeHtml(siteConfig.seoDescription);
      indexHtml = indexHtml.replace(/<meta name="description" content=".*?" \/>/, () => `<meta name="description" content="${safeSeoDesc}" />`);
      indexHtml = indexHtml.replace(/<meta property="og:description" content=".*?" \/>/, () => `<meta property="og:description" content="${safeSeoDesc}" />`);
      indexHtml = indexHtml.replace(/<meta name="twitter:description" content=".*?" \/>/, () => `<meta name="twitter:description" content="${safeSeoDesc}" />`);
    }

    // Keep JSON-LD WebSite & Organization "name" in sync with targetSiteName
    indexHtml = indexHtml.replace(
      /("@type":\s*"(?:WebSite|Organization)",[\s\S]*?"name":\s*)"[^"]*"/g,
      (_, prefix) => `${prefix}${JSON.stringify(targetSiteName)}`
    );

    writeFileSync(indexHtmlPath, indexHtml, 'utf8');
    console.log('✅ Updated index.html with all latest posts, semantic #root content, and SEO tags.');
  }

  // 4. Update public/sitemap.xml & public/rss.xml
  const todayStr = new Date().toISOString().split('T')[0];

  const thumbMap = {};
  const sitemapUrls = [
    `  <!-- Main Home Page -->\n  <url>\n    <loc>https://oasis46.com/</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n    <image:image>\n      <image:loc>https://oasis46.com/logo.jpg</image:loc>\n      <image:title>${escapeXml(targetSiteName)} 공식 로고</image:title>\n    </image:image>\n  </url>`,
    `  <!-- Community Individual Posts (${indexablePosts.length} entries) -->`,
    ...indexablePosts.map((post) => {
      const postDate = post.date || todayStr;
      let thumb = post.thumbnail;
      if (thumb && thumb.startsWith('/')) {
        thumbMap[post.id] = thumb;
        thumb = 'https://oasis46.com' + thumb;
      } else if (!thumb || !thumb.startsWith('http') || thumb.startsWith('data:')) {
        const thumbFile = `post_${post.id}_thumb.webp`;
        if (existsSync(resolve(rootDir, `public/images/posts/${thumbFile}`))) {
          thumbMap[post.id] = `/images/posts/${thumbFile}`;
          thumb = `https://oasis46.com/images/posts/${thumbFile}`;
        } else {
          thumb = 'https://oasis46.com/logo.jpg';
        }
      }
      const cleanTitle = escapeXml(post.title || '');
      return `  <url>\n    <loc>https://oasis46.com/?post=${encodeURIComponent(post.id)}</loc>\n    <lastmod>${postDate}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n    <image:image>\n      <image:loc>${escapeXml(thumb)}</image:loc>\n      <image:title>${cleanTitle}</image:title>\n    </image:image>\n  </url>`;
    })
  ].join('\n\n');

  writeFileSync(
    resolve(rootDir, 'netlify/functions/thumb-map.mjs'),
    `// Auto-generated by scripts/sync-seo.js\nexport const KNOWN_THUMBS = ${JSON.stringify(thumbMap, null, 2)};\n`,
    'utf8'
  );

  const fullSitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${sitemapUrls}\n</urlset>\n`;

  writeFileSync(sitemapPath, fullSitemapXml, 'utf8');
  console.log(`✅ Successfully generated public/sitemap.xml with ${indexablePosts.length} dynamic posts.`);

  const rssItems = indexablePosts.map((post) => {
    const link = `https://oasis46.com/?post=${encodeURIComponent(post.id)}`;
    const rawDesc = cleanSnippet(post.summary) || cleanSnippet(post.content);
    const desc = rawDesc.slice(0, 400) || `${post.title} - ${targetSiteName}`;
    const authorName = (post.author || targetSiteName).replace(/[()<>]/g, '').trim() || targetSiteName;
    return `    <item>\n      <title>${escapeXml(post.title || '오아시스 VIP 리포트')}</title>\n      <link>${escapeXml(link)}</link>\n      <guid isPermaLink="true">${escapeXml(link)}</guid>\n      <category>${escapeXml(post.category || '매거진')}</category>\n      <author>${escapeXml(`vip@oasis-agent.com (${authorName})`)}</author>\n      <dc:creator>${escapeXml(authorName)}</dc:creator>\n      <pubDate>${toRfc822(post.date, post.createdAt)}</pubDate>\n      <description>${escapeXml(desc)}</description>\n    </item>`;
  }).join('\n');

  const fullRssXml = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n  <channel>\n    <title>${escapeXml(targetSiteName)} | 필리핀 마닐라 카지노 공식 VIP 에이전시</title>\n    <link>https://oasis46.com/</link>\n    <atom:link href="https://oasis46.com/rss.xml" rel="self" type="application/rss+xml" />\n    <description>${escapeXml(targetSiteName)} - 필리핀 마닐라 및 클락 5성급 카지노 리조트 공식 VIP 에이전트 프로모션, 호텔 정보 및 여행 가이드</description>\n    <language>ko</language>\n    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>\n${rssItems}\n  </channel>\n</rss>\n`;

  writeFileSync(resolve(rootDir, 'public/rss.xml'), fullRssXml, 'utf8');
  console.log(`✅ Successfully generated public/rss.xml with ${indexablePosts.length} items.`);
}

syncSEO().then(() => {
  console.log('🎉 SEO sync completed successfully.');
  process.exit(0);
}).catch((e) => {
  console.error('❌ SEO sync error:', e);
  process.exit(1);
});
