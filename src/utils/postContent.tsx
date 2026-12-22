import React from 'react';
import { PostMapLocation } from '../types';
import { buildSemanticImageAlt, getPostPath, normalizeEditorialCopy } from './slug';

/**
 * Utilities for parsing and rendering post body content with:
 * 1. Font Size & Boldness / Rich typography system:
 *    - Font Sizes: [크기:특대], [크기:대], [크기:중], [크기:기본], [크기:소], [대제목], [소제목], [작은글씨]
 *    - Font Weights: **텍스트**, [굵게], [bold], [중간굵기], [semibold], [보통]
 *    - Highlights & Accents: [형광펜], [골드], [파랑], [빨강], [밑줄]
 *    - Block Elements: Markdown headings (##, ###), Quotes (> or [인용]), Bullet lists (- or •), Dividers (---)
 * 2. Media placeholders:
 *    - Photos: [사진1] ~ [사진6], [이미지1], [image1]
 *    - Google Maps: [지도:오카다 마닐라], [지도:오카다 마닐라|주소], [구글지도:장소명], [map:Query]
 */

export interface ContentSegment {
  type: 'text' | 'image' | 'map';
  text?: string;
  imageIndex?: number;
  imageUrl?: string;
  imageLabel?: string;
  mapQuery?: string;
  mapTitle?: string;
  mapAddress?: string;
  mapEmbedUrl?: string;
}

export function parsePostContent(
  content: string,
  images: string[] = [],
  defaultMap?: PostMapLocation
): ContentSegment[] {
  if (!content) return [];

  // Regex matching either photo tag or map tag
  // Group 1 & 2: Photos: [사진1], [image 2]
  // Group 3 & 4: Maps: [지도:장소명|주소], [구글지도:장소명], [map:query], [지도]
  const regex = /\[(?:(사진|이미지|image|IMAGE)[_\s]*([1-9][0-9]*)|(지도|구글지도|googlemap|google_map|map)(?::\s*([^\]]+))?)\]/gi;
  const segments: ContentSegment[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(content)) !== null) {
    const matchStart = match.index;
    const matchEnd = regex.lastIndex;

    // Push preceding text segment if non-empty
    if (matchStart > lastIndex) {
      segments.push({
        type: 'text',
        text: content.substring(lastIndex, matchStart),
      });
    }

    // 1. Photo tag match
    if (match[1]) {
      const photoNumber = parseInt(match[2], 10);
      const photoIdx = photoNumber - 1; // 0-based index
      const imgUrl = images && images[photoIdx] ? images[photoIdx] : undefined;

      if (imgUrl) {
        segments.push({
          type: 'image',
          imageIndex: photoIdx,
          imageUrl: imgUrl,
          imageLabel: `사진 ${photoNumber}`,
        });
      } else {
        // Photo not found, output raw tag text
        segments.push({
          type: 'text',
          text: match[0],
        });
      }
    }
    // 2. Map tag match
    else if (match[3]) {
      const arg = match[4]?.trim();

      if (arg) {
        let title: string | undefined = undefined;
        let address: string | undefined = undefined;
        let query = arg;

        if (arg.includes('|')) {
          const parts = arg.split('|').map((p) => p.trim());
          title = parts[0] || undefined;
          address = parts[1] || undefined;
          query = address ? `${title || ''} ${address}`.trim() : title || arg;
        } else {
          title = arg;
          query = arg;
        }

        segments.push({
          type: 'map',
          mapTitle: title,
          mapAddress: address,
          mapQuery: query,
        });
      } else if (defaultMap && defaultMap.query) {
        segments.push({
          type: 'map',
          mapTitle: defaultMap.title,
          mapAddress: defaultMap.address,
          mapQuery: defaultMap.query,
          mapEmbedUrl: defaultMap.embedUrl,
        });
      } else {
        segments.push({
          type: 'text',
          text: match[0],
        });
      }
    }

    lastIndex = matchEnd;
  }

  // Push remaining text
  if (lastIndex < content.length) {
    segments.push({
      type: 'text',
      text: content.substring(lastIndex),
    });
  }

  return segments;
}

/**
 * Checks if a specific photo index (0-based) is already placed in the content string
 */
export function isPhotoInContent(content: string, photoIndex: number): boolean {
  if (!content) return false;
  const photoNum = photoIndex + 1;
  const regex = new RegExp(`\\[(사진|이미지|image|IMAGE)[_\\s]*${photoNum}\\]`, 'i');
  return regex.test(content);
}

/**
 * Checks if any map tag is placed in the content string
 */
export function isMapInContent(content: string): boolean {
  if (!content) return false;
  const regex = /\[(지도|구글지도|googlemap|google_map|map)(?::[^\]]*)?\]/i;
  return regex.test(content);
}

/**
 * Returns the standard tag for a photo number, e.g. [사진1]
 */
export function getPhotoTag(photoNumber: number): string {
  return `[사진${photoNumber}]`;
}

/**
 * Returns the tag for a map, e.g. [지도:오카다 마닐라|주소]
 */
export function getMapTag(placeName: string, address?: string): string {
  if (address) {
    return `[지도:${placeName}|${address}]`;
  }
  return `[지도:${placeName}]`;
}

/**
 * Strips all formatting tags and HTML from content for clean summaries, cards, and meta tags.
 */
export function stripFormattingTags(content: string): string {
  if (!content) return '';
  return normalizeEditorialCopy(content)
    // Remove HTML tags (tables, div, span, etc.)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    // Remove photo & map tags
    .replace(/\[(?:사진|이미지|image|IMAGE)[_\s]*[1-9][0-9]*\]/gi, '')
    .replace(/\[(?:지도|구글지도|googlemap|google_map|map)(?::[^\]]+)?\]/gi, '')
    // Remove font size tags
    .replace(/\[(?:크기|size):[^\]]+\]/gi, '')
    .replace(/\[\/(?:크기|size)\]/gi, '')
    .replace(/\[(?:특대|대제목|소제목|작은글씨)\]/gi, '')
    .replace(/\[\/(?:특대|대제목|소제목|작은글씨)\]/gi, '')
    // Remove weight & style tags
    .replace(/\[(?:굵게|bold|중간굵기|중간|semibold|medium|보통)\]/gi, '')
    .replace(/\[\/(?:굵게|bold|중간굵기|중간|semibold|medium|보통)\]/gi, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    // Remove color, highlight, quote tags
    .replace(/\[(?:형광펜|highlight|노랑|밑줄|u|골드|gold|파랑|blue|빨강|red|인용|quote|구분선)\]/gi, '')
    .replace(/\[\/(?:형광펜|highlight|노랑|밑줄|u|골드|gold|파랑|blue|빨강|red|인용|quote)\]/gi, '')
    // Remove markdown headings & quotes & bullets
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s*/gm, '')
    .replace(/^[-*•]\s+/gm, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Helper to determine CSS classes for font sizes.
 */
function getFontSizeClass(val: string): string {
  const norm = val.trim().toLowerCase();
  if (['특대', 'xl', '24', '24px', '26', '28'].includes(norm)) {
    return 'text-2xl sm:text-3xl font-black text-slate-900 inline-block my-1 leading-snug';
  }
  if (['대', 'large', 'lg', '20', '20px', '22', '대제목'].includes(norm)) {
    return 'text-xl sm:text-2xl font-bold text-slate-900 inline-block my-1 leading-snug';
  }
  if (['중', 'medium', 'md', '17', '17px', '18', '소제목'].includes(norm)) {
    return 'text-base sm:text-lg font-semibold text-slate-800 inline-block my-0.5 leading-snug';
  }
  if (['소', 'small', 'sm', '12', '12px', '13', '작은글씨'].includes(norm)) {
    return 'text-xs text-slate-500 leading-normal inline-block';
  }
  return 'text-sm sm:text-[15px] leading-relaxed';
}

/**
 * Parses inline string into React nodes supporting nested bold, sizes, underlines, highlights, and colors.
 */
function renderInlineContent(text: string, keyPrefix = 'inline'): React.ReactNode[] {
  if (!text) return [];

  // Master regex matching all inline tokens
  const regex = /(\[(?:크기|size):([^\]]+)\]([\s\S]*?)\[\/(?:크기|size)\])|(\[(대제목|소제목|특대|작은글씨)\]([\s\S]*?)\[\/\5\])|(\[(?:굵게|bold)\]([\s\S]*?)\[\/(?:굵게|bold)\])|(<b>([\s\S]*?)<\/b>)|(<strong>([\s\S]*?)<\/strong>)|(\*\*([^\*]+?)\*\*)|(\[(?:중간굵기|중간|semibold|medium)\]([\s\S]*?)\[\/(?:중간굵기|중간|semibold|medium)\])|(\[(?:밑줄|u)\]([\s\S]*?)\[\/(?:밑줄|u)\])|(<u>([\s\S]*?)<\/u>)|(\[(?:형광펜|highlight|노랑)\]([\s\S]*?)\[\/(?:형광펜|highlight|노랑)\])|(\[(?:골드|gold)\]([\s\S]*?)\[\/(?:골드|gold)\])|(\[(?:파랑|blue)\]([\s\S]*?)\[\/(?:파랑|blue)\])|(\[(?:빨강|red)\]([\s\S]*?)\[\/(?:빨강|red)\])|(\[(?:인용|quote)\]([\s\S]*?)\[\/(?:인용|quote)\])/i;

  const nodes: React.ReactNode[] = [];
  let remaining = text;
  let counter = 0;

  while (remaining.length > 0) {
    const match = regex.exec(remaining);
    if (!match) {
      // No more tags, append remaining raw text
      nodes.push(remaining);
      break;
    }

    const matchIndex = match.index;
    if (matchIndex > 0) {
      nodes.push(remaining.substring(0, matchIndex));
    }

    const matchedFull = match[0];
    const nodeKey = `${keyPrefix}-${counter++}`;

    // 1. [크기:대]...[/크기]
    if (match[1]) {
      const sizeVal = match[2];
      const inner = match[3];
      nodes.push(
        <span key={nodeKey} className={getFontSizeClass(sizeVal)}>
          {renderInlineContent(inner, `${nodeKey}-sz`)}
        </span>
      );
    }
    // 2. [대제목]...[/대제목] or [소제목]... or [특대]... or [작은글씨]...
    else if (match[4]) {
      const tagType = match[5];
      const inner = match[6];
      nodes.push(
        <span key={nodeKey} className={getFontSizeClass(tagType)}>
          {renderInlineContent(inner, `${nodeKey}-named`)}
        </span>
      );
    }
    // 3. [굵게]...[/굵게]
    else if (match[7]) {
      const inner = match[8];
      nodes.push(
        <strong key={nodeKey} className="font-bold text-slate-900">
          {renderInlineContent(inner, `${nodeKey}-b`)}
        </strong>
      );
    }
    // 4. <b>...</b>
    else if (match[9]) {
      const inner = match[10];
      nodes.push(
        <strong key={nodeKey} className="font-bold text-slate-900">
          {renderInlineContent(inner, `${nodeKey}-b2`)}
        </strong>
      );
    }
    // 5. <strong>...</strong>
    else if (match[11]) {
      const inner = match[12];
      nodes.push(
        <strong key={nodeKey} className="font-bold text-slate-900">
          {renderInlineContent(inner, `${nodeKey}-str`)}
        </strong>
      );
    }
    // 6. **...**
    else if (match[13]) {
      const inner = match[14];
      nodes.push(
        <strong key={nodeKey} className="font-bold text-slate-900">
          {renderInlineContent(inner, `${nodeKey}-star`)}
        </strong>
      );
    }
    // 7. [중간굵기]...[/중간굵기]
    else if (match[15]) {
      const inner = match[16];
      nodes.push(
        <span key={nodeKey} className="font-semibold text-slate-800">
          {renderInlineContent(inner, `${nodeKey}-semi`)}
        </span>
      );
    }
    // 8. [밑줄]...[/밑줄]
    else if (match[17]) {
      const inner = match[18];
      nodes.push(
        <span key={nodeKey} className="underline underline-offset-4 decoration-[#30308A]/40 font-medium">
          {renderInlineContent(inner, `${nodeKey}-u`)}
        </span>
      );
    }
    // 9. <u>...</u>
    else if (match[19]) {
      const inner = match[20];
      nodes.push(
        <span key={nodeKey} className="underline underline-offset-4 decoration-[#30308A]/40 font-medium">
          {renderInlineContent(inner, `${nodeKey}-u2`)}
        </span>
      );
    }
    // 10. [형광펜]...[/형광펜]
    else if (match[21]) {
      const inner = match[22];
      nodes.push(
        <mark key={nodeKey} className="bg-amber-200/80 text-amber-950 px-1.5 py-0.5 rounded font-medium border border-amber-300/40">
          {renderInlineContent(inner, `${nodeKey}-hl`)}
        </mark>
      );
    }
    // 11. [골드]...[/골드]
    else if (match[23]) {
      const inner = match[24];
      nodes.push(
        <span key={nodeKey} className="text-[#B8860B] font-bold">
          {renderInlineContent(inner, `${nodeKey}-gold`)}
        </span>
      );
    }
    // 12. [파랑]...[/파랑]
    else if (match[25]) {
      const inner = match[26];
      nodes.push(
        <span key={nodeKey} className="text-[#30308A] font-bold">
          {renderInlineContent(inner, `${nodeKey}-blue`)}
        </span>
      );
    }
    // 13. [빨강]...[/빨강]
    else if (match[27]) {
      const inner = match[28];
      nodes.push(
        <span key={nodeKey} className="text-rose-600 font-bold">
          {renderInlineContent(inner, `${nodeKey}-red`)}
        </span>
      );
    }
    // 14. [인용]...[/인용]
    else if (match[29]) {
      const inner = match[30];
      nodes.push(
        <span
          key={nodeKey}
          className="my-2 pl-3.5 py-2 border-l-4 border-[#30308A] bg-slate-50 text-slate-700 italic rounded-r-lg font-medium block"
        >
          {renderInlineContent(inner, `${nodeKey}-quote`)}
        </span>
      );
    } else {
      nodes.push(matchedFull);
    }

    remaining = remaining.substring(matchIndex + matchedFull.length);
  }

  return nodes;
}

/**
 * High-performance React component to render formatted post text blocks.
 * Supports HTML tables, rich HTML formatting, headings, bullet points, quotes, dividers, and legacy tags.
 * Strictly avoids rendering `<h1>` tags to protect the 100-point SEO single-H1 rule!
 */
export const FormattedPostContent: React.FC<{
  content: string;
  images?: string[];
  defaultMap?: PostMapLocation;
  className?: string;
  postTitle?: string;
  postCategory?: string;
  resortHint?: string;
  onImageClick?: (src: string) => void;
}> = ({
  content,
  images = [],
  defaultMap,
  className = '',
  postTitle = '',
  postCategory = '',
  resortHint = '',
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);

  const html = React.useMemo(() => {
    if (!content || typeof content !== 'string') return '';
    try {
      const safeImages = Array.isArray(images) ? images : [];
      return postContentToHtml(content, safeImages, defaultMap, false /* viewer mode */, {
        title: postTitle,
        category: postCategory,
        resortHint,
      });
    } catch (err) {
      console.warn('[FormattedPostContent] Safe fallback triggered:', err);
      return '';
    }
  }, [content, images, defaultMap, postTitle, postCategory, resortHint]);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || !html) return;
    const imgs = el.querySelectorAll('img');
    imgs.forEach((img) => {
      if (img.src.includes('google.com/maps')) return;
      const adjustImageSize = () => {
        if (!img.naturalWidth || !img.naturalHeight) return;
        const isPortrait = img.naturalHeight > img.naturalWidth;
        img.classList.add('oasis-post-gallery-img');
        if (isPortrait) {
          img.classList.add('is-portrait');
        } else {
          img.classList.remove('is-portrait');
        }

        const fig = img.closest('figure');
        if (fig) {
          if (isPortrait) {
            fig.classList.add('is-portrait');
          } else {
            fig.classList.remove('is-portrait');
          }
          fig.style.backgroundColor = 'transparent';
        }
        const p = img.closest('p');
        if (p) {
          p.style.textAlign = 'center';
        }
      };
      if (img.complete && img.naturalWidth > 0) {
        adjustImageSize();
      } else {
        img.addEventListener('load', adjustImageSize, { once: true });
      }
    });
  }, [html]);

  if (!content) return null;

  return (
    <div
      ref={containerRef}
      className={`oasis-article-content oasis-post-body leading-relaxed text-slate-800 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

/**
 * Creates clean viewer HTML for an inline photo in published posts with rich semantic ALT attributes:
 * - Mobile & Tablet: optimized to fill 100% width cleanly
 * - PC body landscape images: standardized to max 760px width, center aligned
 * - PC body portrait images: standardized to max 450px width, center aligned
 * - Zero gray background, no zoom distortion, pure crisp rendering
 */
export function createViewerPhotoHtml(
  photoIndex: number,
  imageUrl: string,
  caption?: string,
  altContext?: { title?: string; category?: string; resortHint?: string }
): string {
  const rawAlt = buildSemanticImageAlt({
    title: altContext?.title || '',
    category: altContext?.category || '',
    resortHint: altContext?.resortHint || '',
    caption: caption || '',
    index: photoIndex,
  });
  const cleanAlt = rawAlt.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const safeSrc = String(imageUrl || '').replace(/"/g, '&quot;');
  return `<figure class="oasis-viewer-photo my-4 sm:my-8 w-full max-w-full lg:max-w-[760px] mx-auto text-center flex flex-col items-center justify-center bg-transparent">
    <img src="${safeSrc}" alt="${cleanAlt}" class="oasis-post-gallery-img h-auto max-h-none lg:max-h-[850px] object-contain mx-auto rounded-xl sm:rounded-2xl transition-all duration-300 w-full lg:w-auto max-w-full block bg-transparent" style="background-color: transparent;" loading="lazy" decoding="async" onload="if(this.naturalHeight>this.naturalWidth){this.classList.add('is-portrait');if(this.parentElement)this.parentElement.classList.add('is-portrait');}" />
    ${caption ? `<figcaption class="text-xs sm:text-sm text-slate-500 mt-2 px-4 text-center font-medium">${caption}</figcaption>` : ''}
  </figure>`;
}

/**
 * Creates clean viewer HTML for an inline map in published posts
 */
export function createViewerMapHtml(title: string, address?: string, query?: string): string {
  const finalQuery = (query || (address ? `${title} ${address}` : title)).trim();
  const safeQuery = encodeURIComponent(finalQuery);
  return `<div class="my-2.5 rounded-2xl overflow-hidden border border-indigo-200 shadow-sm bg-white p-3 space-y-2 max-w-[760px] mx-auto">
    <div class="flex items-center gap-2">
      <span class="w-6 h-6 rounded-lg bg-[#30308A] text-white flex items-center justify-center text-xs font-bold">📍</span>
      <div>
        <div class="font-bold text-slate-900 text-sm leading-tight">${title || finalQuery}</div>
        ${address ? `<div class="text-xs text-slate-500 leading-tight mt-0.5">${address}</div>` : ''}
      </div>
    </div>
    <div class="rounded-xl overflow-hidden border border-slate-200 h-52 sm:h-60 bg-slate-100 relative">
      <iframe src="https://maps.google.com/maps?q=${safeQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed" class="w-full h-full border-0" loading="lazy"></iframe>
    </div>
  </div>`;
}

/**
 * Creates clean viewer HTML for an inline post recommendation card in published posts (SEO internal link)
 */
export function createViewerPostLinkHtml(postId: string, title: string, category?: string): string {
  const safeTitle = (title || '추천 매거진 리포트').replace(/"/g, '&quot;');
  const cleanHref = getPostPath(postId.trim());
  return `<div class="oasis-post-link-card my-5 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-slate-50 via-indigo-50/25 to-amber-50/20 border border-indigo-100/90 shadow-2xs hover:shadow-md transition-all max-w-[760px] mx-auto not-prose">
    <a href="${cleanHref}" data-post-id="${postId.trim()}" class="flex items-center gap-3.5 text-inherit no-underline group cursor-pointer" title="${safeTitle} 읽어보기">
      <div class="w-11 h-11 sm:w-13 sm:h-13 rounded-xl bg-[#30308A] text-white flex items-center justify-center font-black shrink-0 shadow-xs group-hover:scale-105 transition-transform">
        <span class="text-xs font-bold font-montserrat tracking-tight text-[#E5B54F]">VIP</span>
      </div>
      <div class="flex-1 min-w-0">
        <div class="flex items-center gap-2 mb-0.5">
          <span class="text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#30308A] text-white">함께 읽는 추천글</span>
          ${category ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">${category}</span>` : ''}
        </div>
        <h4 class="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-[#30308A] truncate transition-colors leading-snug">
          ${safeTitle}
        </h4>
        <p class="text-[11px] text-slate-500 line-clamp-1 mt-0.5">오아시스 공식 VIP 리포트 전문 확인하기</p>
      </div>
      <div class="shrink-0 flex items-center gap-1 text-[#30308A] font-bold text-xs group-hover:translate-x-1 transition-transform pr-1">
        <span class="hidden sm:inline">바로가기</span>
        <span>→</span>
      </div>
    </a>
  </div>`;
}

/**
 * Creates visual HTML for an inline post recommendation card inside the WYSIWYG editor
 */
export function createVisualPostLinkHtml(postId: string, title: string, category?: string): string {
  const safeTitle = (title || '추천 매거진 리포트').replace(/"/g, '&quot;');
  return `<div class="visual-post-link-card my-3 p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50/80 via-blue-50/50 to-slate-50 border border-indigo-200 shadow-xs select-none relative max-w-[760px] mx-auto" contenteditable="false" data-post-id="${postId.trim()}" data-post-title="${safeTitle}" data-post-category="${category || ''}">
    <div class="flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <span class="w-8 h-8 rounded-xl bg-[#30308A] text-white flex items-center justify-center text-xs font-bold shrink-0">🔗</span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 mb-0.5">
            <span class="text-[10px] font-bold text-[#30308A]">본문 추천글 내부링크 카드</span>
            ${category ? `<span class="text-[10px] px-1.5 py-0.2 rounded bg-indigo-100 text-indigo-800 font-bold">${category}</span>` : ''}
          </div>
          <div class="text-xs sm:text-sm font-bold text-slate-900 truncate">${safeTitle}</div>
        </div>
      </div>
      <button type="button" class="delete-post-link-btn px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-600 text-xs font-bold transition-all cursor-pointer shrink-0">
        ✕ 링크 삭제
      </button>
    </div>
  </div>`;
}

/**
 * Creates visual HTML for an inline photo card inside the WYSIWYG editor
 */
export function createVisualPhotoHtml(photoIndex: number, imageUrl: string): string {
  const photoNum = photoIndex + 1;
  return `<div class="visual-photo-card my-3 p-1 rounded-2xl select-none relative group w-full max-w-full lg:max-w-[760px] mx-auto" contenteditable="false" data-photo-idx="${photoIndex}">
    <div class="relative rounded-xl overflow-hidden flex items-center justify-center p-0 bg-transparent">
      <img src="${imageUrl}" alt="사진 ${photoNum}" class="w-full h-auto object-contain mx-auto rounded-lg pointer-events-none bg-transparent" />
      <button type="button" class="delete-photo-btn absolute top-2.5 right-2.5 px-3 py-1 rounded-lg bg-red-600/90 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow transition-all cursor-pointer">
        ✕ 사진 삭제
      </button>
    </div>
  </div>`;
}

/**
 * Creates visual HTML for an inline map card inside the WYSIWYG editor
 */
export function createVisualMapHtml(title: string, address?: string, query?: string): string {
  const finalQuery = (query || (address ? `${title} ${address}` : title)).trim();
  const safeQuery = encodeURIComponent(finalQuery);
  return `<div class="visual-map-card my-2.5 p-3 bg-gradient-to-br from-indigo-50/70 via-blue-50/40 to-slate-50 rounded-2xl border border-indigo-200/90 select-none relative" contenteditable="false" data-map-title="${title}" data-map-address="${address || ''}" data-map-query="${finalQuery}">
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-2">
        <span class="w-7 h-7 rounded-xl bg-[#30308A] flex items-center justify-center text-white text-xs shadow-xs">📍</span>
        <div>
          <div class="font-bold text-slate-900 text-sm leading-tight">${title || finalQuery}</div>
          ${address ? `<div class="text-xs text-slate-500 leading-tight mt-0.5">${address}</div>` : ''}
        </div>
      </div>
      <button type="button" class="delete-map-btn px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-rose-100 hover:text-rose-700 text-slate-600 text-xs font-bold transition-all cursor-pointer">
        ✕ 본문에서 제거
      </button>
    </div>
    <div class="rounded-xl overflow-hidden border border-indigo-100 shadow-xs h-44 bg-slate-100 relative">
      <iframe src="https://maps.google.com/maps?q=${safeQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed" class="w-full h-full border-0 pointer-events-none" loading="lazy"></iframe>
    </div>
  </div>`;
}

/**
 * Strips dangerous inline layout styles from pasted HTML while preserving rich formatting
 */
export function cleanPastedHtml(rawHtml: string): string {
  if (!rawHtml) return '';
  if (typeof window === 'undefined') return rawHtml;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<body>${rawHtml}</body>`, 'text/html');

    // Remove script, style, meta, link tags
    doc.querySelectorAll('script, style, meta, link, object, embed').forEach((el) => el.remove());

    const allEls = doc.querySelectorAll('*');
    allEls.forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style) {
        // Strip layout-breaking positioning, floats, and zero/fixed heights
        htmlEl.style.removeProperty('position');
        htmlEl.style.removeProperty('top');
        htmlEl.style.removeProperty('left');
        htmlEl.style.removeProperty('bottom');
        htmlEl.style.removeProperty('right');
        htmlEl.style.removeProperty('float');
        htmlEl.style.removeProperty('clear');
        htmlEl.style.removeProperty('height');
        htmlEl.style.removeProperty('min-height');
        htmlEl.style.removeProperty('max-height');
        htmlEl.style.removeProperty('width');
        htmlEl.style.removeProperty('overflow');
        htmlEl.style.removeProperty('display');
        htmlEl.style.removeProperty('line-height');
        htmlEl.style.removeProperty('margin');
        htmlEl.style.removeProperty('margin-top');
        htmlEl.style.removeProperty('margin-bottom');
        htmlEl.style.removeProperty('margin-left');
        htmlEl.style.removeProperty('margin-right');
        htmlEl.style.removeProperty('transform');
      }

      // Convert wrapper divs to paragraphs
      if (el.tagName === 'DIV' && !el.querySelector('p, div, table, ul, ol, blockquote, h1, h2, h3, h4, h5, h6')) {
        const p = doc.createElement('p');
        p.innerHTML = el.innerHTML || '<br>';
        el.parentNode?.replaceChild(p, el);
      }
    });

    return doc.body.innerHTML;
  } catch {
    return rawHtml;
  }
}

/**
 * Converts pasted plain text with line breaks into clean paragraph HTML
 */
export function textToCleanHtmlParagraphs(plainText: string): string {
  if (!plainText) return '<p><br></p>';
  const lines = plainText.split(/\r?\n/);
  return lines
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return '<p><br></p>';
      }
      const escaped = line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      return `<p>${escaped}</p>`;
    })
    .join('');
}

/**
 * Detects whether content is formatted as HTML (contains HTML tags)
 */
export function isHtmlContent(str: string): boolean {
  if (!str) return false;
  return /<\/?(?:p|div|table|tbody|thead|tr|td|th|h[1-6]|ul|ol|li|blockquote|section|article|span|mark|strong|b|em|i|u|s|hr|img|iframe|font|center|figure|pre|code)\b/i.test(str);
}

/**
 * Ensures any bare <table> in HTML is wrapped in a responsive container with styling classes.
 * Uses DOMParser to avoid destroying inner tags, divs, and table structures.
 */
export function wrapTablesWithResponsiveContainer(html: string): string {
  if (!html || !html.includes('<table')) return html;
  if (typeof window === 'undefined') return html;

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(`<body>${html}</body>`, 'text/html');
    const tables = doc.querySelectorAll('table');
    if (tables.length === 0) return html;

    tables.forEach((table) => {
      table.classList.add('oasis-table');
      if (!table.classList.contains('min-w-full')) {
        table.classList.add('min-w-full', 'border-collapse', 'border', 'border-slate-300', 'rounded-xl', 'overflow-hidden', 'text-sm');
      }

      // Check if already in a responsive wrapper
      const parent = table.parentElement;
      if (
        parent &&
        (parent.classList.contains('oasis-table-wrap') ||
          parent.classList.contains('table-responsive') ||
          parent.classList.contains('overflow-x-auto'))
      ) {
        return;
      }

      const wrapper = doc.createElement('div');
      wrapper.className = 'oasis-table-wrap overflow-x-auto my-3 max-w-full';
      table.parentNode?.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });

    return doc.body.innerHTML;
  } catch {
    return html;
  }
}

/**
 * Converts post text (with HTML tables, rich formatting, [사진1], [형광펜], **bold**, ## Headings)
 * into real visual WYSIWYG HTML or viewer HTML.
 * Completely preserves user-written HTML, styling, tables, spans, and markdown without destructive stripping!
 */
export function postContentToHtml(
  content: string,
  images: string[] = [],
  defaultMap?: PostMapLocation,
  isEditorMode: boolean = false,
  altContext?: { title?: string; category?: string; resortHint?: string }
): string {
  if (!content || typeof content !== 'string') return '<p><br></p>';

  const safeImages = Array.isArray(images) ? images : [];
  const normalizedContent = isEditorMode ? content : normalizeEditorialCopy(content);

  // 1. Process inline Photo tags [사진1] ~ [사진6] (including when wrapped in paragraphs)
  let processed = normalizedContent.replace(
    /(?:<p[^>]*>\s*)?\[(?:사진|이미지|image|IMAGE)[_\s]*([1-9][0-9]*)\](?:\s*<\/p>)?/gi,
    (_match, p1) => {
      const photoNum = parseInt(p1, 10);
      const idx = photoNum - 1;
      const imgUrl = safeImages[idx] && typeof safeImages[idx] === 'string' ? safeImages[idx] : undefined;
      if (imgUrl) {
        return isEditorMode
          ? createVisualPhotoHtml(idx, imgUrl)
          : createViewerPhotoHtml(idx, imgUrl, undefined, altContext);
      }
      if (isEditorMode) {
        return `<p class="leading-relaxed text-slate-500 font-mono">[사진 ${photoNum} 미등록]</p>`;
      }
      return '';
    }
  );

  // 2. Process inline Map tags [지도:장소명|주소]
  processed = processed.replace(
    /(?:<p[^>]*>\s*)?\[(?:지도|구글지도|googlemap|google_map|map)(?::\s*([^\]]+))?\](?:\s*<\/p>)?/gi,
    (match, arg) => {
      const trimmedArg = arg?.trim();
      let title = '';
      let address = '';
      let query = '';
      if (trimmedArg) {
        if (trimmedArg.includes('|')) {
          const spl = trimmedArg.split('|').map((p: string) => p.trim());
          title = spl[0];
          address = spl[1] || '';
          query = address ? `${title} ${address}` : title;
        } else {
          title = trimmedArg;
          query = trimmedArg;
        }
      } else if (defaultMap) {
        title = defaultMap.title || '대표 위치';
        address = defaultMap.address || '';
        query = defaultMap.query || title;
      }
      if (title || query) {
        return isEditorMode
          ? createVisualMapHtml(title || query, address, query)
          : createViewerMapHtml(title || query, address, query);
      }
      return match;
    }
  );

  // 2.5 Process inline Recommended Post Link tags [추천글:글제목|post-id] or [추천글:post-id]
  processed = processed.replace(
    /(?:<p[^>]*>\s*)?\[(?:추천글|연관글|추천포스트|related_post|related)(?::\s*([^\]]+))?\](?:\s*<\/p>)?/gi,
    (match, arg) => {
      const trimmedArg = arg?.trim();
      if (!trimmedArg) return '';
      let title = '';
      let postId = '';
      let category = '';
      if (trimmedArg.includes('|')) {
        const parts = trimmedArg.split('|').map((p: string) => p.trim());
        title = parts[0];
        postId = parts[1] || '';
        category = parts[2] || '';
      } else {
        postId = trimmedArg;
      }
      if (!postId) return match;
      return isEditorMode
        ? createVisualPostLinkHtml(postId, title || '추천 매거진 리포트', category)
        : createViewerPostLinkHtml(postId, title || '추천 매거진 리포트', category);
    }
  );

  // 3. If content is already HTML (from visual editor or rich HTML):
  if (isHtmlContent(processed)) {
    let html = processed;

    // Wrap bare tables in responsive container
    if (html.includes('<table')) {
      html = wrapTablesWithResponsiveContainer(html);
    }

    // Convert legacy inline tokens
    html = inlineTagsToHtml(html);

    // Strictly avoid h1 in article body to preserve 100-point SEO single-H1 score
    html = html.replace(/<h1(\b[^>]*)>/gi, '<h2$1>').replace(/<\/h1>/gi, '</h2>');

    // Collapse excessive empty paragraphs (only if 4 or more consecutive blank lines)
    html = html.replace(/(?:<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s*)\s*<\/p>\s*){4,}/gi, '<p><br></p><p><br></p>');

    return html.trim();
  }

  // 4. Otherwise, handle plain text / markdown format with clean paragraph and list grouping
  const lines = processed.split(/\r?\n/);
  const htmlParts: string[] = [];
  let inList = false;
  let currentParagraphLines: string[] = [];

  const flushParagraph = () => {
    if (currentParagraphLines.length > 0) {
      const contentStr = currentParagraphLines.map((l) => inlineTagsToHtml(l)).join('<br>');
      htmlParts.push(`<p class="leading-relaxed text-slate-800">${contentStr}</p>`);
      currentParagraphLines = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Check for bullet list item
    const listMatch = rawLine.match(/^[-*•]\s+(.*)$/);
    if (listMatch) {
      flushParagraph();
      const bulletContent = listMatch[1].trim();
      if (!bulletContent) {
        if (inList) {
          htmlParts.push('</ul>');
          inList = false;
        }
        htmlParts.push('<p><br></p>');
        continue;
      }
      if (!inList) {
        htmlParts.push('<ul class="list-disc ml-5 my-1 text-slate-800 space-y-0.5">');
        inList = true;
      }
      const formatted = inlineTagsToHtml(bulletContent);
      htmlParts.push(`<li>${formatted}</li>`);
      continue;
    } else if (inList) {
      htmlParts.push('</ul>');
      inList = false;
    }

    // Empty line separates paragraphs
    if (trimmed === '') {
      flushParagraph();
      htmlParts.push('<p><br></p>');
      continue;
    }

    // Divider
    if (/^(\-{3,}|\*{3,}|_{3,}|\[구분선\])$/.test(trimmed)) {
      flushParagraph();
      htmlParts.push('<hr class="my-3 border-t border-slate-200" />');
      continue;
    }

    // Heading 2 (## Title)
    const h2Match = rawLine.match(/^##\s+(.*)$/);
    if (h2Match) {
      flushParagraph();
      const formatted = inlineTagsToHtml(h2Match[1]);
      htmlParts.push(`<h2 class="text-xl sm:text-2xl font-bold text-slate-900 my-2 pb-1 border-b border-slate-100">${formatted}</h2>`);
      continue;
    }

    // Heading 3 (### Title)
    const h3Match = rawLine.match(/^###\s+(.*)$/);
    if (h3Match) {
      flushParagraph();
      const formatted = inlineTagsToHtml(h3Match[1]);
      htmlParts.push(`<h3 class="text-lg sm:text-xl font-bold text-slate-900 my-1.5">${formatted}</h3>`);
      continue;
    }

    // Blockquote (> Quote)
    const quoteMatch = rawLine.match(/^>\s*(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      const formatted = inlineTagsToHtml(quoteMatch[1]);
      htmlParts.push(`<blockquote class="my-2 pl-4 py-1.5 border-l-4 border-[#30308A] bg-slate-50 text-slate-700 italic rounded-r-lg font-medium">${formatted}</blockquote>`);
      continue;
    }

    // Normal contiguous line of text (accumulate in current paragraph)
    currentParagraphLines.push(rawLine);
  }

  flushParagraph();
  if (inList) {
    htmlParts.push('</ul>');
  }

  return htmlParts.join('').trim();
}

/**
 * Converts inline legacy tokens to HTML while preserving valid user HTML tags, spans, and attributes.
 */
function inlineTagsToHtml(text: string): string {
  if (!text) return '';

  let html = text;

  // Clean legacy and previous inline-block spans back to clean standard font tags
  html = html.replace(/<span class="[^"]*(?:text-xl|oasis-font-lg)[^"]*"[^>]*>([\s\S]*?)<\/span>/gi, '<font size="5">$1</font>');
  html = html.replace(/<span class="[^"]*(?:text-base|oasis-font-md)[^"]*"[^>]*>([\s\S]*?)<\/span>/gi, '<font size="4">$1</font>');
  html = html.replace(/<span class="[^"]*(?:text-xs|oasis-font-sm)[^"]*"[^>]*>([\s\S]*?)<\/span>/gi, '<font size="2">$1</font>');

  // Convert legacy font size shortcodes: [크기:대], [대제목], etc.
  html = html.replace(/\[(?:크기|size):(특대|xl|24|대|large|lg|20)\]([\s\S]*?)\[\/(?:크기|size)\]/gi, '<font size="5">$2</font>');
  html = html.replace(/\[(?:크기|size):(중|medium|md|17)\]([\s\S]*?)\[\/(?:크기|size)\]/gi, '<font size="4">$2</font>');
  html = html.replace(/\[(?:크기|size):(보통|normal|기본|14|15|16)\]([\s\S]*?)\[\/(?:크기|size)\]/gi, '<font size="3">$2</font>');
  html = html.replace(/\[(?:크기|size):(소|small|sm|12)\]([\s\S]*?)\[\/(?:크기|size)\]/gi, '<font size="2">$2</font>');
  html = html.replace(/\[(대제목|특대)\]([\s\S]*?)\[\/\1\]/gi, '<font size="5">$2</font>');
  html = html.replace(/\[소제목\]([\s\S]*?)\[\/소제목\]/gi, '<font size="4">$2</font>');
  html = html.replace(/\[작은글씨\]([\s\S]*?)\[\/작은글씨\]/gi, '<font size="2">$2</font>');

  // Convert legacy highlight tags to real HTML <mark>
  html = html.replace(/\[(?:형광펜|highlight|노랑)\]([\s\S]*?)\[\/(?:형광펜|highlight|노랑)\]/gi, '<mark class="bg-amber-200 text-amber-950 px-1 py-0.5 rounded font-medium border border-amber-300/60">$1</mark>');

  // Convert legacy colors to <font color>
  html = html.replace(/\[(?:골드|gold)\]([\s\S]*?)\[\/(?:골드|gold)\]/gi, '<font color="#b8860b"><strong>$1</strong></font>');
  html = html.replace(/\[(?:파랑|blue)\]([\s\S]*?)\[\/(?:파랑|blue)\]/gi, '<font color="#30308A"><strong>$1</strong></font>');
  html = html.replace(/\[(?:빨강|red)\]([\s\S]*?)\[\/(?:빨강|red)\]/gi, '<font color="#e11d48"><strong>$1</strong></font>');

  // Convert legacy weights
  html = html.replace(/\[(?:굵게|bold)\]([\s\S]*?)\[\/(?:굵게|bold)\]/gi, '<strong class="font-bold text-slate-900">$1</strong>');
  html = html.replace(/\*\*([^\*]+?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>');
  html = html.replace(/\[(?:중간굵기|중간|semibold|medium)\]([\s\S]*?)\[\/(?:중간굵기|중간|semibold|medium)\]/gi, '<span class="font-semibold text-slate-800">$1</span>');

  // Convert legacy underline
  html = html.replace(/\[(?:밑줄|u)\]([\s\S]*?)\[\/(?:밑줄|u)\]/gi, '<u class="underline decoration-[#30308A]/40 font-medium">$1</u>');

  return html;
}

/**
 * Converts visual WYSIWYG HTML from contentEditable back into clean, portable post content.
 * 100% PRESERVES user HTML, tables, styling, tags, and formatting without destructive stripping!
 */
export function htmlToPostContent(htmlOrElement: HTMLElement | string): string {
  if (!htmlOrElement) return '';
  if (typeof window === 'undefined') {
    return typeof htmlOrElement === 'string' ? htmlOrElement : '';
  }

  try {
    let container: HTMLElement;

    if (typeof htmlOrElement === 'string') {
      const parser = new DOMParser();
      const doc = parser.parseFromString(`<div>${htmlOrElement}</div>`, 'text/html');
      container = (doc.body.firstElementChild || doc.body) as HTMLElement;
    } else {
      // Clone node so we never mutate the live visual editor DOM
      container = htmlOrElement.cloneNode(true) as HTMLElement;
    }

    // 1. Convert visual photo cards back to portable [사진N] shortcodes
    const photoCards = container.querySelectorAll('.visual-photo-card, [data-photo-idx]');
    photoCards.forEach((card) => {
      const idx = card.getAttribute('data-photo-idx');
      const photoNum = idx !== null ? Number(idx) + 1 : 1;
      const p = document.createElement('p');
      p.textContent = `[사진${photoNum}]`;

      // Remove immediately following empty spacer paragraph if present
      const nextEl = card.nextElementSibling;
      if (nextEl && nextEl.tagName === 'P' && (nextEl.innerHTML === '<br>' || nextEl.innerHTML.trim() === '')) {
        nextEl.remove();
      }
      const prevEl = card.previousElementSibling;
      if (prevEl && prevEl.tagName === 'P' && (prevEl.innerHTML === '<br>' || prevEl.innerHTML.trim() === '')) {
        prevEl.remove();
      }

      card.parentNode?.replaceChild(p, card);
    });

    // 2. Convert visual map cards back to portable [지도:...] shortcodes
    const mapCards = container.querySelectorAll('.visual-map-card, [data-map-title]');
    mapCards.forEach((card) => {
      const title = card.getAttribute('data-map-title') || card.getAttribute('data-map-query') || '';
      const address = card.getAttribute('data-map-address') || '';

      const nextEl = card.nextElementSibling;
      if (nextEl && nextEl.tagName === 'P' && (nextEl.innerHTML === '<br>' || nextEl.innerHTML.trim() === '')) {
        nextEl.remove();
      }
      const prevEl = card.previousElementSibling;
      if (prevEl && prevEl.tagName === 'P' && (prevEl.innerHTML === '<br>' || prevEl.innerHTML.trim() === '')) {
        prevEl.remove();
      }

      if (title) {
        const p = document.createElement('p');
        p.textContent = `[지도:${title}${address ? `|${address}` : ''}]`;
        card.parentNode?.replaceChild(p, card);
      } else {
        card.remove();
      }
    });

    // 2.5. Convert visual post link cards back to portable [추천글:...] shortcodes
    const postLinkCards = container.querySelectorAll('.visual-post-link-card, [data-post-id]');
    postLinkCards.forEach((card) => {
      const id = card.getAttribute('data-post-id') || '';
      const title = card.getAttribute('data-post-title') || '';
      const category = card.getAttribute('data-post-category') || '';

      const nextEl = card.nextElementSibling;
      if (nextEl && nextEl.tagName === 'P' && (nextEl.innerHTML === '<br>' || nextEl.innerHTML.trim() === '')) {
        nextEl.remove();
      }
      const prevEl = card.previousElementSibling;
      if (prevEl && prevEl.tagName === 'P' && (prevEl.innerHTML === '<br>' || prevEl.innerHTML.trim() === '')) {
        prevEl.remove();
      }

      if (id) {
        const p = document.createElement('p');
        p.textContent = title ? `[추천글:${title}|${id}${category ? `|${category}` : ''}]` : `[추천글:${id}]`;
        card.parentNode?.replaceChild(p, card);
      } else {
        card.remove();
      }
    });

    // 3. Remove internal editor buttons or UI helpers if any slipped in
    container.querySelectorAll('.delete-photo-btn, .delete-map-btn, .delete-post-link-btn').forEach((btn) => btn.remove());

    // 4. Safe removal of internal decorative heading point bars without throwing invalid selector errors
    try {
      container.querySelectorAll('span').forEach((el) => {
        const cls = el.className || '';
        if (
          (cls.includes('w-1.5') || cls.includes('rounded-full')) &&
          (el.parentElement?.tagName === 'H2' || el.parentElement?.tagName === 'H3')
        ) {
          el.remove();
        }
      });
    } catch {}

    // 5. Clean up any trailing/leading empty paragraph artifacts & normalize browser-generated divs
    let html = container.innerHTML;

    // Normalize browser-generated <div><br></div> to clean <p><br></p>
    html = html.replace(/<div><br\s*\/?><\/div>/gi, '<p><br></p>');
    html = html.replace(/<p[^>]*>\s*<\/p>/gi, '<p><br></p>');
    html = html.replace(/<div>\s*<\/div>/gi, '');

    // Normalize excessive <p><br></p> occurrences (collapse 4 or more into at most 2)
    html = html.replace(/(?:<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s*)\s*<\/p>\s*){4,}/gi, '<p><br></p><p><br></p>');

    // Strip empty paragraphs from very beginning and very end of post
    html = html.replace(/^(?:\s*<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s*)\s*<\/p>\s*)+/i, '');
    html = html.replace(/(?:\s*<p[^>]*>\s*(?:<br\s*\/?>|&nbsp;|\s*)\s*<\/p>\s*)+$/i, '');

    return html.trim();
  } catch (err) {
    console.warn('[htmlToPostContent] Fallback triggered:', err);
    return typeof htmlOrElement === 'string' ? htmlOrElement : (htmlOrElement as HTMLElement)?.innerHTML || '';
  }
}

/**
 * Convenience helper to render post content to pristine viewer HTML
 */
export function renderPostContentToHtml(
  content: string,
  images: string[] = [],
  defaultMap?: PostMapLocation,
  altContext?: { title?: string; category?: string; resortHint?: string }
): string {
  return postContentToHtml(content, images, defaultMap, false /* viewer mode */, altContext);
}

