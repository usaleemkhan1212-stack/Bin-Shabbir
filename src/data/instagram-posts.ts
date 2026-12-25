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
  { code: "DaU4CEnI7Ue", date: "3 July 2026" },
  { code: "DaSd8J-NOgI", date: "2 July 2026" },
  { code: "DaPe5rPNNJS", date: "1 July 2026" },
  { code: "DaNFM3sND1a", date: "30 June 2026" },
  { code: "DaFk-rhN8o7", date: "27 June 2026" },
  { code: "DaArGitNiwi", date: "25 June 2026" },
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
