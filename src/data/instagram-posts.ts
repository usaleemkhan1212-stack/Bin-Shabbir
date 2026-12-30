import type { InstagramPost } from "~/lib/instagram";

/**
 * The posts the homepage Instagram section shows when no
 * `INSTAGRAM_ACCESS_TOKEN` is set: the latest reels from @binshabbirofficial,
 * newest first. Each entry is the code from the post's address —
 * instagram.com/reel/<code>/ — and the date it went up.
 *
 * Instagram serves a public post's cover image at /p/<code>/media/, so these
 * show the real cover without a token. They do not update by themselves: to
 * show newer posts, put the new codes at the top. With a token set, the
 * section shows the live feed instead and this list is not used.
 */
const PINNED: { code: string; date: string }[] = [
  { code: "DhkbMEGJlQ9", date: "30 December 2026" },
  { code: "DhkTuMepE7U", date: "30 December 2026" },
  { code: "DhiPfIfpzny", date: "29 December 2026" },
  { code: "DhhwhV6JmxM", date: "29 December 2026" },
  { code: "DhgGPYhpPH8", date: "28 December 2026" },
  { code: "Dhfdc5Bplbj", date: "28 December 2026" },
];

export const PINNED_INSTAGRAM_POSTS: InstagramPost[] = PINNED.map(
  ({ code, date }) => ({
    id: code,
    imageUrl: `https://www.instagram.com/p/${code}/media/?size=l`,
    permalink: `https://www.instagram.com/reel/${code}/`,
    caption: `Bin Shabbir reel from ${date}`,
    isVideo: true,
  }),
);
