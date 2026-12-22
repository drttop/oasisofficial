import { PostItem, ResortSlug } from '../types';
import {
  SITE_URL,
  BRAND_NAME,
  EDITORIAL_TEAM_NAME,
  RESORT_SLUGS,
  CASINO_ID_TO_RESORT_SLUG,
  RESORT_ROUTE_META,
  LEGACY_POST_ALIASES,
  KNOWN_POST_SLUGS,
  toKebabAscii,
  generatePostSlug,
  getPostSlug,
  getPostPath,
  getPostCanonicalUrl,
  getResortPath,
  normalizePagePath,
  resolvePostIdFromSlug,
  decodeHtmlEntities,
  escapeXml,
  normalizeEditorialCopy,
  normalizeEditorialAuthor,
  formatSeoDescription,
  extractFirstContentImage,
  inferRelatedResorts,
  MAX_SITE_SEO_DESCRIPTION_LENGTH,
  DEFAULT_SITE_SEO_TITLE,
  DEFAULT_SITE_SEO_DESCRIPTION,
  normalizeSiteSeoDescription,
  buildSemanticImageAlt,
  CORE_GUIDE_FAQS,
  getGuideFaqsForPost,
} from './seoCore';

export {
  SITE_URL,
  BRAND_NAME,
  EDITORIAL_TEAM_NAME,
  RESORT_SLUGS,
  CASINO_ID_TO_RESORT_SLUG,
  RESORT_ROUTE_META,
  LEGACY_POST_ALIASES,
  KNOWN_POST_SLUGS,
  toKebabAscii,
  generatePostSlug,
  getPostSlug,
  getPostPath,
  getPostCanonicalUrl,
  getResortPath,
  normalizePagePath,
  resolvePostIdFromSlug,
  decodeHtmlEntities,
  escapeXml,
  normalizeEditorialCopy,
  normalizeEditorialAuthor,
  formatSeoDescription,
  extractFirstContentImage,
  inferRelatedResorts,
  MAX_SITE_SEO_DESCRIPTION_LENGTH,
  DEFAULT_SITE_SEO_TITLE,
  DEFAULT_SITE_SEO_DESCRIPTION,
  normalizeSiteSeoDescription,
  buildSemanticImageAlt,
  CORE_GUIDE_FAQS,
  getGuideFaqsForPost,
};

export function isValidResortSlug(value: string): value is ResortSlug {
  return (RESORT_SLUGS as readonly string[]).includes(value);
}

export function findPostBySlugOrId(posts: PostItem[], slugOrId: string | null): PostItem | undefined {
  if (!slugOrId || !posts || posts.length === 0) return undefined;
  const raw = String(slugOrId).trim();
  const lower = raw.toLowerCase();
  const normalizedSlug = toKebabAscii(raw);

  // 1. Direct match by post.slug, generated slug, or post.id
  const directMatch = posts.find((p) => {
    const pId = String(p.id).toLowerCase();
    const pSlug = getPostSlug(p).toLowerCase();
    return pId === lower || pSlug === normalizedSlug || pSlug === lower;
  });
  if (directMatch) return directMatch;

  // 2. Reverse lookup from KNOWN_POST_SLUGS -> post.id
  const mappedId = resolvePostIdFromSlug(normalizedSlug);
  if (mappedId) {
    const byMapped = posts.find((p) => String(p.id).toLowerCase() === mappedId.toLowerCase());
    if (byMapped) return byMapped;
  }

  // 3. Legacy aliases & stripped numeric IDs
  const aliasTarget = LEGACY_POST_ALIASES[lower as keyof typeof LEGACY_POST_ALIASES];
  if (aliasTarget) {
    const byAlias = posts.find((p) => String(p.id).toLowerCase() === aliasTarget.toLowerCase());
    if (byAlias) return byAlias;
  }

  const strippedTarget = lower.replace(/^(post-|promo-|notice-)/, '');
  return posts.find((p) => {
    const pId = String(p.id).toLowerCase();
    const strippedPId = pId.replace(/^(post-|promo-|notice-)/, '');
    return (
      (strippedPId && strippedPId === strippedTarget) ||
      `post-${lower}` === pId ||
      `promo-${lower}` === pId ||
      `notice-${lower}` === pId
    );
  });
}
