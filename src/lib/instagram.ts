/**
 * Latest posts from the house's Instagram account.
 *
 * Instagram only serves an account's posts to someone holding that account's
 * access token, through the Instagram API with Instagram Login (a Business or
 * Creator account is required). There is no public, token-free way to read a
 * profile, and scraping the page breaks without warning, so this does neither:
 * with no `INSTAGRAM_ACCESS_TOKEN` it returns no posts, and the section keeps
 * its own photography.
 *
 * The request runs on the server, so the token never reaches the browser. A
 * failed or slow request also returns no posts — the homepage never waits on,
 * or breaks because of, Instagram.
 */

export type InstagramPost = {
  id: string;
  /** The image to show: the photo itself, or a video's cover frame. */
  imageUrl: string;
  permalink: string;
  caption: string;
  isVideo: boolean;
};

type InstagramMedia = {
  id: string;
  caption?: string;
  media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  media_url?: string;
  thumbnail_url?: string;
  permalink: string;
};

const ENDPOINT = "https://graph.instagram.com/me/media";
const FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink";
const TIMEOUT_MS = 3500;
/** How long one fetch is reused before asking Instagram again. */
const CACHE_MS = 15 * 60 * 1000;

let cached: { token: string; at: number; posts: InstagramPost[] } | null = null;

/** Map the API's media list to what the page shows, dropping anything unusable. */
export function toPosts(
  media: InstagramMedia[],
  limit: number,
): InstagramPost[] {
  return media
    .map((item) => {
      const isVideo = item.media_type === "VIDEO";
      const imageUrl = isVideo ? item.thumbnail_url : item.media_url;
      if (!imageUrl || !item.permalink) return null;
      return {
        id: item.id,
        imageUrl,
        permalink: item.permalink,
        caption: (item.caption ?? "").trim(),
        isVideo,
      };
    })
    .filter((post): post is InstagramPost => post !== null)
    .slice(0, limit);
}

export async function getInstagramPosts(
  token: string | undefined,
  limit = 6,
  fetcher: typeof fetch = fetch,
): Promise<InstagramPost[]> {
  if (!token) return [];
  if (cached && cached.token === token && Date.now() - cached.at < CACHE_MS) {
    return cached.posts.slice(0, limit);
  }

  const url = `${ENDPOINT}?fields=${FIELDS}&limit=${Math.max(limit, 12)}&access_token=${encodeURIComponent(token)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetcher(url, { signal: controller.signal });
    if (!response.ok) {
      console.warn(
        `Instagram feed unavailable (${response.status}); showing house photography.`,
      );
      return [];
    }
    const body = (await response.json()) as { data?: InstagramMedia[] };
    const posts = toPosts(body.data ?? [], 12);
    cached = { token, at: Date.now(), posts };
    return posts.slice(0, limit);
  } catch {
    console.warn(
      "Instagram feed did not answer in time; showing house photography.",
    );
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/** Forget the cached feed. For tests. */
export function resetInstagramCache() {
  cached = null;
}
