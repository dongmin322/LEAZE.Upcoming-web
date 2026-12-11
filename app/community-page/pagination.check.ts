// Run: node app/community-page/pagination.check.ts
import assert from "node:assert/strict";
import { feedOrder, pageButtons, pageCount, pageRange, timeAgo } from "./pagination.ts";

assert.equal(pageCount(0), 1);
assert.equal(pageCount(5), 1);
assert.equal(pageCount(6), 2);
assert.equal(pageCount(11), 2);
assert.equal(pageCount(12), 3);
assert.deepEqual(pageRange(1), [0, 5]);
assert.deepEqual(pageRange(2), [5, 11]);
assert.deepEqual(pageRange(3), [11, 17]);
assert.deepEqual(pageButtons(1, 1), [1]);
assert.deepEqual(pageButtons(1, 3), [1, 2, 3]);
assert.deepEqual(pageButtons(1, 9), [1, 2, 3, 4, 5]);
assert.deepEqual(pageButtons(5, 9), [3, 4, 5, 6, 7]);
assert.deepEqual(pageButtons(9, 9), [5, 6, 7, 8, 9]);
const posts = [{ id: "new", likes: 0 }, { id: "a", likes: 31 }, { id: "b", likes: 31 }, { id: "c", likes: 5 }];
assert.deepEqual(feedOrder(posts).map((p) => p.id), ["a", "new", "b", "c"]);
assert.deepEqual(feedOrder([]), []);
const now = 1_000_000_000;
assert.equal(timeAgo(now - 30_000, now), "방금 전");
assert.equal(timeAgo(now - 5 * 60_000, now), "5분 전");
assert.equal(timeAgo(now - 3 * 3_600_000, now), "3시간 전");
assert.equal(timeAgo(now - 2 * 86_400_000, now), "2일 전");
console.log("pagination ok");
