export function perfectMatching(edges) {
  const n = edges.length;
  const matchR = Array(n).fill(-1);

  const orderShuffle = (arr) => {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  function bpm(u, seen) {
    for (const v of edges[u]) {
      if (seen[v]) continue;
      seen[v] = true;
      if (matchR[v] < 0 || bpm(matchR[v], seen)) {
        matchR[v] = u;
        return true;
      }
    }
    return false;
  }

  const givers = orderShuffle([...Array(n).keys()]);
  for (const u of givers) {
    edges[u] = orderShuffle(edges[u]);
    const seen = Array(n).fill(false);
    if (!bpm(u, seen)) {
      const err = new Error(
        "No perfect matching exists for given constraints."
      );
      err.status = 409;
      err.code = "NO_SOLUTION";
      err.details = { giver: u };
      throw err;
    }
  }
  return matchR;
}
