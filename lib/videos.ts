import {type Locale} from './i18n';
import videoData from '@/data/videos.json';

export type Video = { isDemo?: boolean; title: string; description?: string; youtubeUrl: string; videoId: string };

export function getYouTubeVideoId(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const raw = value.trim();
    const url = new URL(raw.includes('://') ? raw : `https://${raw}`);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    const segments = url.pathname.split('/').filter(Boolean);
    let id: string | null = null;
    if (['youtu.be', 'www.youtu.be'].includes(host) && segments.length === 1) id = segments[0];
    else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      else if (segments.length === 2 && segments[0] === 'shorts') id = segments[1];
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch { return null; }
}

export function parseVideos(value: unknown, locale: Locale = 'ka'): Video[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap(entry => {
    if (!entry || typeof entry !== 'object') return [];
    const { youtubeUrl, isDemo } = entry;
    const {title, description} = entry.translations?.[locale] ?? entry;
    const videoId = getYouTubeVideoId(youtubeUrl);
    if (isDemo !== undefined && typeof isDemo !== 'boolean') return [];
    if (!videoId || typeof title !== 'string' || !title.trim() || (description !== undefined && typeof description !== 'string')) return [];
    return [{ ...(isDemo !== undefined ? { isDemo } : {}), title: title.trim(), ...(description?.trim() ? { description: description.trim() } : {}), youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`, videoId }];
  });
}

export function getVideos(locale:Locale='ka'){return parseVideos(videoData,locale);}
export const videos = getVideos();
