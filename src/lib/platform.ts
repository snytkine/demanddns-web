import type { Platform } from '../config/site';

/**
 * Guesses the visitor's desktop platform from the user agent string.
 *
 * Browsers on Linux often say x86_64 on an ARM computer too, so the page always offers both packages.
 *
 * @param userAgent - navigator.userAgent value
 * @returns the detected platform, or `null` for mobile and unknown systems
 */
export function detectPlatform(userAgent: string): Platform | null {
  if (/android|iphone|ipad|ipod/i.test(userAgent)) return null;
  if (/windows/i.test(userAgent)) return 'windows';
  if (/macintosh|mac os x/i.test(userAgent)) return 'mac';
  if (/linux/i.test(userAgent)) return /aarch64|arm64/i.test(userAgent) ? 'linux-arm' : 'linux';
  return null;
}

/**
 * Where a download comes in the list: the visitor's own platform first, then the package for the other
 * processor when the visitor has Linux, then the rest in their usual order.
 *
 * @param platform - the platform of the download
 * @param detected - the visitor's platform, or `null` when it is not known
 * @returns a number to sort by, lowest first
 */
export function downloadRank(platform: Platform, detected: Platform | null): number {
  if (platform === detected) return 0;
  return platform.startsWith('linux') && detected?.startsWith('linux') ? 1 : 2;
}
