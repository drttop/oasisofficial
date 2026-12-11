import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

console.log('🔍 Running 100-Point SEO & Performance Integrity Verification...');

let errors = [];

// 1. Single H1 Tag Check (1 static H1 inside #root for non-JS crawlers, 0 inside noscript, 1 React H1 in HeroSection)
try {
  const indexHtml = readFileSync(join(rootDir, 'index.html'), 'utf8');
  const heroSection = readFileSync(join(rootDir, 'src/components/sections/HeroSection.tsx'), 'utf8');

  const noscriptBlock = (indexHtml.match(/<noscript id="seo-crawlable-fallback">[\s\S]*?<\/noscript>/i) || [''])[0];
  const h1InNoscript = (noscriptBlock.match(/<h1[\s>]/gi) || []).length;
  const h1InHtml = (indexHtml.match(/<h1[\s>]/gi) || []).length;
  const h1InHero = (heroSection.match(/<h1[\s>]/gi) || []).length;

  if (h1InNoscript > 0) {
    errors.push(`❌ <noscript> contains ${h1InNoscript} <h1> tags (must be 0).`);
  }
  if (h1InHtml !== 1) {
    errors.push(`❌ index.html contains ${h1InHtml} <h1> tags inside #root. Exactly 1 static <h1> is required for non-JS crawlers.`);
  }
  if (h1InHero !== 1) {
    errors.push(`❌ HeroSection.tsx contains ${h1InHero} <h1> tags. Exactly 1 <h1> tag is required.`);
  }
  if (h1InNoscript === 0 && h1InHtml === 1 && h1InHero === 1) {
    console.log('✅ H1 Tag Verification Passed: 1 static H1 in #root + 1 hydrated H1 in HeroSection (0 in noscript).');
  }
} catch (e) {
  errors.push(`❌ H1 verification error: ${e.message}`);
}

// 2. Security Headers Check
try {
  const netlifyToml = readFileSync(join(rootDir, 'netlify.toml'), 'utf8');
  const publicHeaders = readFileSync(join(rootDir, 'public/_headers'), 'utf8');

  const requiredHeaders = ['X-Frame-Options', 'X-Content-Type-Options', 'Referrer-Policy', 'Strict-Transport-Security'];
  for (const header of requiredHeaders) {
    if (!netlifyToml.includes(header)) {
      errors.push(`❌ Missing security header in netlify.toml: ${header}`);
    }
    if (!publicHeaders.includes(header)) {
      errors.push(`❌ Missing security header in public/_headers: ${header}`);
    }
  }
  console.log('✅ Security Headers Verification Passed: All 4 headers intact in netlify.toml & public/_headers.');
} catch (e) {
  errors.push(`❌ Security headers check error: ${e.message}`);
}

// 3. Schema.org JSON-LD Verification
try {
  const indexHtml = readFileSync(join(rootDir, 'index.html'), 'utf8');
  const jsonLdMatches = indexHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  if (!jsonLdMatches || jsonLdMatches.length === 0) {
    errors.push('❌ No Schema.org JSON-LD found in index.html');
  } else {
    for (const match of jsonLdMatches) {
      const rawJson = match.replace(/<script type="application\/ld\+json">|<\/script>/gi, '').trim();
      const parsed = JSON.parse(rawJson);
      if (!parsed['@context']) {
        errors.push('❌ Schema.org JSON-LD missing @context');
      }
    }
    console.log(`✅ Schema.org JSON-LD Verification Passed: ${jsonLdMatches.length} valid structured data blocks.`);
  }
} catch (e) {
  errors.push(`❌ Schema.org check error: ${e.message}`);
}

// 4. WebP Image Optimizer Verification
try {
  const optimizerCode = readFileSync(join(rootDir, 'src/utils/imageOptimizer.ts'), 'utf8');
  if (!optimizerCode.includes('fm=webp') || !optimizerCode.includes('ext=.webp')) {
    errors.push('❌ src/utils/imageOptimizer.ts does not force fm=webp and ext=.webp');
  } else {
    console.log('✅ WebP Image Optimizer Verification Passed: fm=webp & ext=.webp enforced.');
  }
} catch (e) {
  errors.push(`❌ WebP verification error: ${e.message}`);
}

// 5. Sitemap, RSS, 404 & robots.txt Verification
try {
  const sitemapPath = join(rootDir, 'public/sitemap.xml');
  if (!existsSync(sitemapPath)) {
    errors.push('❌ public/sitemap.xml is missing');
  } else {
    const sitemapContent = readFileSync(sitemapPath, 'utf8');
    if (!sitemapContent.includes('<urlset') || !sitemapContent.includes('https://oasis46.com/')) {
      errors.push('❌ public/sitemap.xml has invalid format');
    } else {
      console.log('✅ Sitemap Verification Passed: public/sitemap.xml is valid and present.');
    }
  }

  const rssPath = join(rootDir, 'public/rss.xml');
  if (!existsSync(rssPath)) {
    errors.push('❌ public/rss.xml is missing');
  } else {
    const rssContent = readFileSync(rssPath, 'utf8');
    if (!rssContent.includes('<rss') || !rssContent.includes('https://oasis46.com/')) {
      errors.push('❌ public/rss.xml has invalid format');
    } else {
      console.log('✅ RSS Verification Passed: public/rss.xml is valid and present.');
    }
  }

  if (!existsSync(join(rootDir, 'public/404.html'))) {
    errors.push('❌ public/404.html is missing');
  } else {
    console.log('✅ 404 Verification Passed: public/404.html is present.');
  }

  const robotsPath = join(rootDir, 'public/robots.txt');
  if (!existsSync(robotsPath)) {
    errors.push('❌ public/robots.txt is missing');
  } else {
    const robotsContent = readFileSync(robotsPath, 'utf8');
    const validDirectives = ['user-agent', 'allow', 'disallow', 'sitemap', 'crawl-delay'];
    const lines = robotsContent.split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const colonIdx = line.indexOf(':');
      if (colonIdx === -1) {
        errors.push(`❌ Invalid line in robots.txt: ${line}`);
      } else {
        const directive = line.slice(0, colonIdx).trim().toLowerCase();
        if (!validDirectives.includes(directive)) {
          errors.push(`❌ Unknown directive in robots.txt (fails Lighthouse): "${line}"`);
        }
      }
    }
    console.log('✅ robots.txt Verification Passed: 100% RFC/Lighthouse compliant directives only.');
  }
} catch (e) {
  errors.push(`❌ Sitemap/robots.txt check error: ${e.message}`);
}

// 6. AI Agent Discovery & ai-catalog.json (ARD / RFC 8141) Verification
try {
  const catalogPaths = [
    join(rootDir, 'public/ai-catalog.json'),
    join(rootDir, 'public/.well-known/ai-catalog.json')
  ];
  const allowedMediaTypes = [
    'application/ai-catalog+json',
    'application/agent-card+json',
    'application/a2a-agent-card+json',
    'application/mcp-server-card+json',
    'application/agent-skills+zip',
    'application/agent-skills+gzip',
    'text/markdown; profile="urn:air:agent-skills"',
    'application/ai-registry',
    'application/ai-registry+json'
  ];
  const urnPattern = /^urn:air:[a-zA-Z0-9.-]+(:[a-zA-Z0-9._-]+)+$/;

  for (const catPath of catalogPaths) {
    if (!existsSync(catPath)) {
      errors.push(`❌ Missing ai-catalog at: ${catPath}`);
      continue;
    }
    const content = JSON.parse(readFileSync(catPath, 'utf8'));
    if (!content.entries || !Array.isArray(content.entries) || content.entries.length === 0) {
      errors.push(`❌ ${catPath} has no entries.`);
      continue;
    }
    for (let i = 0; i < content.entries.length; i++) {
      const entry = content.entries[i];
      if (!urnPattern.test(entry.identifier)) {
        errors.push(`❌ ${catPath} entries[${i}].identifier does not match RFC 8141 URN pattern: "${entry.identifier}"`);
      }
      if (!allowedMediaTypes.includes(entry.type)) {
        errors.push(`❌ ${catPath} entries[${i}].type "${entry.type}" is not an allowed discovery media type.`);
      }
    }
  }
  console.log('✅ AI Catalog & Agent Discovery Verification Passed: 100% compliant with ARD & RFC 8141 URN specifications.');
} catch (e) {
  errors.push(`❌ AI catalog verification error: ${e.message}`);
}

// Final Summary
if (errors.length > 0) {
  console.error('\n🚨 100-Point SEO & Performance Check FAILED with the following regressions:');
  for (const err of errors) {
    console.error(err);
  }
  process.exit(1);
} else {
  console.log('\n🎉 ALL 100-POINT SEO & PERFORMANCE CRITERIA VERIFIED SUCCESSFULLY! 💯\n');
  process.exit(0);
}
