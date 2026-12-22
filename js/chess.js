const KNIGHT_D = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
const KING_D = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
const ROOK_D = [[1,0],[-1,0],[0,1],[0,-1]];
const BISHOP_D = [[1,1],[1,-1],[-1,1],[-1,-1]];

export function squareName(i) {
  return 'ABCDEFGH'[i & 7] + ((i >> 3) + 1);
}

export class Game {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = new Array(64).fill(null);
    const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
    for (let f = 0; f < 8; f++) {
      this.board[f] = { c: 'w', t: back[f] };
      this.board[8 + f] = { c: 'w', t: 'p' };
      this.board[48 + f] = { c: 'b', t: 'p' };
      this.board[56 + f] = { c: 'b', t: back[f] };
    }
    this.turn = 'w';
    this.castling = { wK: true, wQ: true, bK: true, bQ: true };
    this.ep = null;
    this.half = 0;
    this.full = 1;
    this.stack = [];
  }

  inCheck(color) {
    const k = this.board.findIndex(p => p && p.t === 'k' && p.c === color);
    return this.isAttacked(k, color === 'w' ? 'b' : 'w');
  }

  isAttacked(i, by) {
    const f = i & 7, r = i >> 3;
    if (by === 'w') {
      if (r > 0) {
        if (f > 0) { const p = this.board[(r - 1) * 8 + f - 1]; if (p && p.c === 'w' && p.t === 'p') return true; }
        if (f < 7) { const p = this.board[(r - 1) * 8 + f + 1]; if (p && p.c === 'w' && p.t === 'p') return true; }
      }
    } else {
      if (r < 7) {
        if (f > 0) { const p = this.board[(r + 1) * 8 + f - 1]; if (p && p.c === 'b' && p.t === 'p') return true; }
        if (f < 7) { const p = this.board[(r + 1) * 8 + f + 1]; if (p && p.c === 'b' && p.t === 'p') return true; }
      }
    }
    for (const [df, dr] of KNIGHT_D) {
      const nf = f + df, nr = r + dr;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
      const p = this.board[nr * 8 + nf];
      if (p && p.c === by && p.t === 'n') return true;
    }
    for (const [df, dr] of KING_D) {
      const nf = f + df, nr = r + dr;
      if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
      const p = this.board[nr * 8 + nf];
      if (p && p.c === by && p.t === 'k') return true;
    }
    for (const [df, dr] of ROOK_D) {
      let nf = f + df, nr = r + dr;
      while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
        const p = this.board[nr * 8 + nf];
        if (p) { if (p.c === by && (p.t === 'r' || p.t === 'q')) return true; break; }
        nf += df; nr += dr;
      }
    }
    for (const [df, dr] of BISHOP_D) {
      let nf = f + df, nr = r + dr;
      while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
        const p = this.board[nr * 8 + nf];
        if (p) { if (p.c === by && (p.t === 'b' || p.t === 'q')) return true; break; }
        nf += df; nr += dr;
      }
    }
    return false;
  }

  mk(from, to, piece, extra = {}) {
    return {
      from, to, piece,
      captured: extra.captured || null,
      promo: extra.promo || null,
      double: !!extra.double,
      ep: !!extra.ep,
      castle: extra.castle || null,
    };
  }

  pseudoMoves() {
    const moves = [];
    const us = this.turn;
    for (let i = 0; i < 64; i++) {
      const p = this.board[i];
      if (!p || p.c !== us) continue;
      const f = i & 7, r = i >> 3;
      if (p.t === 'p') {
        const dir = us === 'w' ? 1 : -1;
        const start = us === 'w' ? 1 : 6;
        if (r + dir >= 0 && r + dir < 8) {
          const one = (r + dir) * 8 + f;
          if (!this.board[one]) {
            moves.push(this.mk(i, one, p, this.promoOpts(i, one)));
            const two = (r + 2 * dir) * 8 + f;
            if (r === start && !this.board[two]) moves.push(this.mk(i, two, p, { double: true }));
          }
          for (const df of [-1, 1]) {
            const nf = f + df;
            if (nf < 0 || nf > 7) continue;
            const to = (r + dir) * 8 + nf;
            const cap = this.board[to];
            if (cap && cap.c !== us) {
              moves.push(this.mk(i, to, p, { captured: cap, ...this.promoOpts(i, to) }));
            } else if (!cap && to === this.ep) {
              moves.push(this.mk(i, to, p, { ep: true }));
            }
          }
        }
      } else if (p.t === 'n' || p.t === 'k') {
        const dirs = p.t === 'n' ? KNIGHT_D : KING_D;
        for (const [df, dr] of dirs) {
          const nf = f + df, nr = r + dr;
          if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue;
          const to = nr * 8 + nf;
          const q = this.board[to];
          if (!q) moves.push(this.mk(i, to, p));
          else if (q.c !== us) moves.push(this.mk(i, to, p, { captured: q }));
        }
      } else {
        const dirs = p.t === 'r' ? ROOK_D : p.t === 'b' ? BISHOP_D : ROOK_D.concat(BISHOP_D);
        for (const [df, dr] of dirs) {
          let nf = f + df, nr = r + dr;
          while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
            const to = nr * 8 + nf;
            const q = this.board[to];
            if (!q) moves.push(this.mk(i, to, p));
            else {
              if (q.c !== us) moves.push(this.mk(i, to, p, { captured: q }));
              break;
            }
            nf += df; nr += dr;
          }
        }
      }
    }
    if (us === 'w') {
      if (this.castling.wK && !this.board[5] && !this.board[6] &&
          this.board[7] && this.board[7].t === 'r' && this.board[7].c === 'w' &&
          !this.isAttacked(4, 'b') && !this.isAttacked(5, 'b') && !this.isAttacked(6, 'b')) {
        moves.push(this.mk(4, 6, this.board[4], { castle: 'K' }));
      }
      if (this.castling.wQ && !this.board[3] && !this.board[2] && !this.board[1] &&
          this.board[0] && this.board[0].t === 'r' && this.board[0].c === 'w' &&
          !this.isAttacked(4, 'b') && !this.isAttacked(3, 'b') && !this.isAttacked(2, 'b')) {
        moves.push(this.mk(4, 2, this.board[4], { castle: 'Q' }));
      }
    } else {
      if (this.castling.bK && !this.board[61] && !this.board[62] &&
          this.board[63] && this.board[63].t === 'r' && this.board[63].c === 'b' &&
          !this.isAttacked(60, 'w') && !this.isAttacked(61, 'w') && !this.isAttacked(62, 'w')) {
        moves.push(this.mk(60, 62, this.board[60], { castle: 'K' }));
      }
      if (this.castling.bQ && !this.board[59] && !this.board[58] && !this.board[57] &&
          this.board[56] && this.board[56].t === 'r' && this.board[56].c === 'b' &&
          !this.isAttacked(60, 'w') && !this.isAttacked(59, 'w') && !this.isAttacked(58, 'w')) {
        moves.push(this.mk(60, 58, this.board[60], { castle: 'Q' }));
      }
    }
    return moves;
  }

  promoOpts(from, to) {
    const r = to >> 3;
    if (r === 7 || r === 0) {
      const m = this.mk(from, to, this.board[from]);
      return { promo: null };
    }
    return {};
  }

  legalMoves() {
    const us = this.turn;
    return this.pseudoMoves().filter(m => {
      this.make(m);
      const ok = !this.inCheck(us);
      this.unmake();
      return ok;
    });
  }

  make(m) {
    const us = this.turn;
    this.stack.push({ m, castling: { ...this.castling }, ep: this.ep, half: this.half, epCaptured: null });
    const piece = this.board[m.from];
    this.board[m.from] = null;
    if (m.ep) {
      const capIdx = m.to + (us === 'w' ? -8 : 8);
      this.stack[this.stack.length - 1].epCaptured = this.board[capIdx];
      this.board[capIdx] = null;
    }
    this.board[m.to] = m.promo ? { c: us, t: m.promo } : piece;
    this.ep = m.double ? (m.from + m.to) / 2 : null;
    if (m.castle === 'K') {
      this.board[m.to - 1] = this.board[m.to + 1];
      this.board[m.to + 1] = null;
    } else if (m.castle === 'Q') {
      this.board[m.to + 1] = this.board[m.to - 2];
      this.board[m.to - 2] = null;
    }
    if (piece.t === 'k') {
      if (us === 'w') { this.castling.wK = false; this.castling.wQ = false; }
      else { this.castling.bK = false; this.castling.bQ = false; }
    }
    if (m.from === 7 || m.to === 7) this.castling.wK = false;
    if (m.from === 0 || m.to === 0) this.castling.wQ = false;
    if (m.from === 63 || m.to === 63) this.castling.bK = false;
    if (m.from === 56 || m.to === 56) this.castling.bQ = false;
    this.half = (piece.t === 'p' || m.captured || m.ep) ? 0 : this.half + 1;
    if (us === 'b') this.full++;
    this.turn = us === 'w' ? 'b' : 'w';
  }

  unmake() {
    const undo = this.stack.pop();
    const m = undo.m;
    const us = this.turn === 'w' ? 'b' : 'w';
    this.turn = us;
    this.castling = undo.castling;
    this.ep = undo.ep;
    this.half = undo.half;
    this.board[m.from] = m.piece;
    if (m.ep) {
      this.board[m.to] = null;
      this.board[m.to + (us === 'w' ? -8 : 8)] = undo.epCaptured;
    } else {
      this.board[m.to] = m.captured || null;
    }
    if (m.castle === 'K') {
      this.board[m.to + 1] = this.board[m.to - 1];
      this.board[m.to - 1] = null;
    } else if (m.castle === 'Q') {
      this.board[m.to - 2] = this.board[m.to + 1];
      this.board[m.to + 1] = null;
    }
    if (us === 'b') this.full--;
  }

  status() {
    const moves = this.legalMoves();
    const check = this.inCheck(this.turn);
    if (moves.length === 0) return check ? 'checkmate' : 'stalemate';
    if (this.half >= 100) return 'draw50';
    return check ? 'check' : 'ok';
  }
}
