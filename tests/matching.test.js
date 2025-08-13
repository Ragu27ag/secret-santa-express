import { perfectMatching } from "../src/utils/matching.js";

describe("perfectMatching", () => {
  test("finds perfect matching on simple derangement for 4 nodes", () => {
    const n = 4;
    const edges = Array.from({ length: n }, (_, i) => {
      const arr = [];
      for (let j = 0; j < n; j++) if (i !== j) arr.push(j);
      return arr;
    });
    const matchR = perfectMatching(edges);
    expect(matchR.filter((x) => x >= 0).length).toBe(n);
    for (let r = 0; r < n; r++) {
      const g = matchR[r];
      expect(g).not.toBe(r);
    }
  });
});
