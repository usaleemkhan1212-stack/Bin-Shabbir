import assert from "node:assert/strict";

import { beforeEach, test } from "vitest";

import { getInstagramPosts, resetInstagramCache, toPosts } from "../src/lib/instagram.ts";

const MEDIA = [
  { id: "1", media_type: "IMAGE", media_url: "https://cdn/1.jpg", permalink: "https://ig/p/1", caption: "New: Almas\nmore" },
  { id: "2", media_type: "VIDEO", thumbnail_url: "https://cdn/2.jpg", media_url: "https://cdn/2.mp4", permalink: "https://ig/p/2" },
  { id: "3", media_type: "VIDEO", permalink: "https://ig/p/3" },
  { id: "4", media_type: "CAROUSEL_ALBUM", media_url: "https://cdn/4.jpg", permalink: "https://ig/p/4" },
] as const;

beforeEach(() => resetInstagramCache());

test("maps photos, video covers and albums, and drops posts with no image", () => {
  const posts = toPosts([...MEDIA], 6);
  assert.deepEqual(
    posts.map((post) => [post.id, post.imageUrl, post.isVideo]),
    [
      ["1", "https://cdn/1.jpg", false],
      ["2", "https://cdn/2.jpg", true],
      ["4", "https://cdn/4.jpg", false],
    ],
  );
  assert.equal(posts[1].caption, "");
});

test("makes no request without a token", async () => {
  let called = false;
  const posts = await getInstagramPosts(undefined, 6, (async () => {
    called = true;
    return new Response("{}");
  }) as typeof fetch);
  assert.deepEqual(posts, []);
  assert.equal(called, false);
});

test("returns the latest posts, then reuses them from cache", async () => {
  let calls = 0;
  const fetcher = (async () => {
    calls += 1;
    return Response.json({ data: MEDIA });
  }) as typeof fetch;

  assert.equal((await getInstagramPosts("token", 2, fetcher)).length, 2);
  assert.equal((await getInstagramPosts("token", 3, fetcher)).length, 3);
  assert.equal(calls, 1);
});

test("falls back to no posts when Instagram refuses or fails", async () => {
  const refused = (async () => new Response("expired", { status: 400 })) as typeof fetch;
  assert.deepEqual(await getInstagramPosts("token", 6, refused), []);

  const broken = (async () => {
    throw new Error("network");
  }) as typeof fetch;
  assert.deepEqual(await getInstagramPosts("token", 6, broken), []);
});
