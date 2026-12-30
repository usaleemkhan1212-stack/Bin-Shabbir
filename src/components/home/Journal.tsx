import { ArrowUpRight, Play } from "lucide-react";

import { SectionHeading } from "~/components/ui/SectionHeading";
import { BRAND } from "~/data/brand";
import { HOME_BANNERS } from "~/data/banners";
import { BRAND_ASSETS } from "~/data/fragrance-assets";
import { PINNED_INSTAGRAM_POSTS } from "~/data/instagram-posts";
import { cx } from "~/lib/cx";
import type { InstagramPost } from "~/lib/instagram";

/** Horizontal crop per banner, so the scene is kept and the headline is not. */
const JOURNAL_CROP: Record<string, number> = {
  dilkash: 90,
  zulaikha: 75,
  karwan: 88,
};

/** A short, readable description of a post, from its caption. */
function postAlt(post: InstagramPost) {
  const firstLine = post.caption.split("\n")[0]?.trim() ?? "";
  if (!firstLine) return `Instagram post from ${BRAND.instagramHandle}`;
  return firstLine.length > 120 ? `${firstLine.slice(0, 117)}…` : firstLine;
}

/** The three latest posts, in the feed's 4:5 shape, each opening the post itself. */
function InstagramGrid({ posts }: { posts: InstagramPost[] }) {
  return (
    <ul className="mt-14 grid gap-4 sm:grid-cols-3 sm:gap-6">
      {posts.slice(0, 3).map((post) => (
        <li key={post.id}>
          <a
            href={post.permalink}
            target="_blank"
            rel="noreferrer"
            className="group bg-linen relative block aspect-[4/5] overflow-hidden"
          >
            <img
              src={post.imageUrl}
              alt={postAlt(post)}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              // Reel covers are tall with the title near the top: crop the foot, not the title.
              className={cx(
                "absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-105",
                post.isVideo && "object-top",
              )}
            />
            {post.isVideo ? (
              <span
                className="absolute top-3 right-3 text-white drop-shadow"
                aria-hidden="true"
              >
                <Play size={18} strokeWidth={1.5} fill="currentColor" />
              </span>
            ) : null}
            <span className="sr-only">
              {post.isVideo ? "(video)" : ""} Opens on Instagram
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Instagram section.
 *
 * With an `INSTAGRAM_ACCESS_TOKEN` set, it shows the account's latest posts,
 * fetched on the server (see `app/lib/instagram.ts`). Without one, it shows
 * the posts listed in `app/data/instagram-posts.ts`. Only if that list is
 * empty does it fall back to the house's campaign banners.
 */
export function Journal({ posts = [] }: { posts?: InstagramPost[] }) {
  const shown = posts.length > 0 ? posts : PINNED_INSTAGRAM_POSTS;
  const tiles =
    BRAND_ASSETS.journal.length > 0
      ? BRAND_ASSETS.journal.slice(0, 3).map((image) => ({
          key: image.src,
          src: image.src,
          srcSet: undefined as string | undefined,
          alt: image.alt,
          position: "50% 50%",
        }))
      : HOME_BANNERS.map((banner) => ({
          key: banner.handle,
          src: banner.src,
          srcSet: banner.srcset,
          alt: banner.alt,
          // The banners set their headline on the left; each crop starts past it.
          position: `${JOURNAL_CROP[banner.handle] ?? 85}% 50%`,
        }));

  return (
    <section className="band" aria-labelledby="journal-heading">
      <div className="shell">
        <SectionHeading
          id="journal-heading"
          eyebrow={BRAND.instagramHandle}
          title="See it before everyone else."
          lede="New launches, the stories behind them, and a look inside the house."
          align="center"
        />

        {shown.length > 0 ? (
          <InstagramGrid posts={shown} />
        ) : (
          <ul className="mt-14 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {tiles.map((tile) => (
              <li key={tile.key}>
                <a
                  href={BRAND.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="group relative block aspect-[4/5] overflow-hidden"
                >
                  <img
                    src={tile.src}
                    srcSet={tile.srcSet}
                    alt={tile.alt}
                    loading="lazy"
                    decoding="async"
                    sizes="(min-width: 640px) 32vw, 100vw"
                    style={{ objectPosition: tile.position }}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-editorial)] motion-safe:group-hover:scale-105"
                  />
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-14 flex justify-center">
          <a
            href={BRAND.instagram}
            target="_blank"
            rel="noreferrer"
            className="link-line text-ink"
          >
            Follow {BRAND.instagramHandle}
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
