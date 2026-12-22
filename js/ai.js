const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
  ],
};

function evaluate(game) {
  let score = 0;
  for (let i = 0; i < 64; i++) {
    const p = game.board[i];
    if (!p) continue;
    const f = i & 7, r = i >> 3;
    const pst = PST[p.t][(7 - r) * 8 + f];
    const v = VAL[p.t] + pst;
    score += p.c === 'w' ? v : -v;
  }
  return score;
}

function orderMoves(game, moves) {
  for (const m of moves) {
    let s = 0;
    if (m.captured) s += 10 * VAL[m.captured.t] - VAL[m.piece.t];
    if (m.promo) s += VAL[m.promo];
    m._s = s;
  }
  moves.sort((a, b) => b._s - a._s);
  return moves;
}

function negamax(game, depth, alpha, beta) {
  if (depth === 0) return evaluate(game) * (game.turn === 'w' ? 1 : -1);
  const moves = orderMoves(game, game.legalMoves());
  if (moves.length === 0) {
    if (game.inCheck(game.turn)) return -100000 - depth;
    return 0;
  }
  let best = -Infinity;
  for (const m of moves) {
    game.make(m);
    const v = -negamax(game, depth - 1, -beta, -alpha);
    game.unmake();
    if (v > best) best = v;
    if (best > alpha) alpha = best;
    if (alpha >= beta) break;
  }
  return best;
}

export function bestMove(game, depth = 2) {
  const moves = orderMoves(game, game.legalMoves());
  if (moves.length === 0) return null;
  let bestVal = -Infinity;
  let best = [moves[0]];
  for (const m of moves) {
    game.make(m);
    const v = -negamax(game, depth - 1, -Infinity, Infinity);
    game.unmake();
    if (v > bestVal + 1e-9) { bestVal = v; best = [m]; }
    else if (Math.abs(v - bestVal) <= 1e-9) best.push(m);
  }
  return best[Math.floor(Math.random() * best.length)];
}
