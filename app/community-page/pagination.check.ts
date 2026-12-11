// Run: node app/community-page/pagination.check.ts
import assert from "node:assert/strict";
import { pageButtons, pageCount, pageRange } from "./pagination.ts";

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
console.log("pagination ok");
