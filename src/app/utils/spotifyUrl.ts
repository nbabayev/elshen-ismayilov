export const SPOTIFY_URL_ERROR =
  "Yalnız Spotify-ın rəsmi HTTPS linkini daxil edin.";

const OFFICIAL_SPOTIFY_HOSTS = new Set([
  "spotify.com",
  "open.spotify.com",
  "www.spotify.com",
  "spotify.link",
]);

export function normalizeSpotifyUrl(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function isValidSpotifyUrl(value: unknown): boolean {
  const normalized = normalizeSpotifyUrl(value);
  if (!normalized) return true;

  try {
    const url = new URL(normalized);
    return (
      url.protocol === "https:" &&
      (OFFICIAL_SPOTIFY_HOSTS.has(url.hostname.toLowerCase()) ||
        url.hostname.toLowerCase().endsWith(".spotify.com"))
    );
  } catch {
    return false;
  }
}

export class InvalidSpotifyUrlError extends Error {
  constructor() {
    super(SPOTIFY_URL_ERROR);
    this.name = "InvalidSpotifyUrlError";
  }
}

export function validateAndNormalizeSpotifyUrl(value: unknown): string | null {
  const normalized = normalizeSpotifyUrl(value);
  if (!isValidSpotifyUrl(normalized)) {
    throw new InvalidSpotifyUrlError();
  }
  return normalized || null;
}
