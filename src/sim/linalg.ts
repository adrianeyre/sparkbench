/**
 * Dense LU decomposition with partial pivoting, in place on a row-major
 * Float64Array. Dense is fine for the ~200-Node circuits the PRD targets; the
 * elimination skips zero multipliers, so sparse MNA matrices stay cheap.
 */
export class DenseLu {
  readonly n: number;
  readonly matrix: Float64Array;
  private readonly pivots: Int32Array;
  /** The matrix as it was before `factor()`, for iterative refinement. */
  private readonly original: Float64Array;
  private readonly residual: Float64Array;
  /** Index of the first column that had no usable pivot, after a failed `factor()`. */
  singularColumn = -1;

  constructor(n: number) {
    this.n = n;
    this.matrix = new Float64Array(n * n);
    this.pivots = new Int32Array(n);
    this.original = new Float64Array(n * n);
    this.residual = new Float64Array(n);
  }

  /**
   * Factors `matrix` in place. Returns false if it is singular: a pivot is
   * zero or negligible next to the largest entry in the matrix.
   */
  factor(): boolean {
    const { n, matrix: a, pivots } = this;
    let scale = 0;
    for (let i = 0; i < a.length; i += 1) {
      const v = Math.abs(a[i]!);
      if (v > scale) scale = v;
    }
    const tolerance = scale * 1e-15;
    this.singularColumn = -1;
    this.original.set(a);

    for (let k = 0; k < n; k += 1) {
      // Partial pivoting: pick the largest entry in column k at or below row k.
      let pivotRow = k;
      let best = Math.abs(a[k * n + k]!);
      for (let i = k + 1; i < n; i += 1) {
        const v = Math.abs(a[i * n + k]!);
        if (v > best) {
          best = v;
          pivotRow = i;
        }
      }
      pivots[k] = pivotRow;
      if (!(best > tolerance)) {
        this.singularColumn = k;
        return false;
      }
      if (pivotRow !== k) {
        const rk = k * n;
        const rp = pivotRow * n;
        for (let j = 0; j < n; j += 1) {
          const t = a[rk + j]!;
          a[rk + j] = a[rp + j]!;
          a[rp + j] = t;
        }
      }
      const rowK = k * n;
      const inverse = 1 / a[rowK + k]!;
      for (let i = k + 1; i < n; i += 1) {
        const rowI = i * n;
        const entry = a[rowI + k]!;
        if (entry === 0) continue;
        const factor = entry * inverse;
        a[rowI + k] = factor;
        for (let j = k + 1; j < n; j += 1) {
          const u = a[rowK + j]!;
          if (u !== 0) a[rowI + j]! -= factor * u;
        }
      }
    }
    return true;
  }

  /**
   * Solves A·x = b in place (b becomes x), then refines the answer: the
   * residual b − A·x is computed in double-double precision and the
   * correction solved with the same factors. A Node joined to the rest of the
   * circuit only through reverse-biased junctions (conductance ~1e-12 S next
   * to tens of siemens elsewhere) makes the matrix ill-conditioned; without
   * refinement its voltage jitters by millivolts between Newton iterations
   * and never meets the convergence tolerance.
   */
  solve(b: Float64Array, refinements = 2): void {
    const { n, original: a, residual: r } = this;
    if (refinements === 0) {
      this.substitute(b);
      return;
    }
    const rhs = Float64Array.from(b);
    this.substitute(b);
    for (let pass = 0; pass < refinements; pass += 1) {
      let largest = 0;
      for (let i = 0; i < n; i += 1) {
        // r_i = rhs_i − Σ a_ij·x_j, accumulated as an unevaluated sum hi + lo.
        let hi = rhs[i]!;
        let lo = 0;
        const row = i * n;
        for (let j = 0; j < n; j += 1) {
          const aij = a[row + j]!;
          if (aij === 0) continue;
          const [p, pe] = twoProduct(-aij, b[j]!);
          const s = hi + p;
          const bb = s - hi;
          lo += hi - (s - bb) + (p - bb) + pe;
          hi = s;
        }
        r[i] = hi + lo;
        largest = Math.max(largest, Math.abs(r[i]!));
      }
      if (largest === 0) return;
      this.substitute(r);
      for (let i = 0; i < n; i += 1) b[i]! += r[i]!;
    }
  }

  /** Forward and back substitution with the factors. */
  private substitute(b: Float64Array): void {
    const { n, matrix: a, pivots } = this;
    for (let k = 0; k < n; k += 1) {
      const p = pivots[k]!;
      if (p !== k) {
        const t = b[k]!;
        b[k] = b[p]!;
        b[p] = t;
      }
    }
    // Forward substitution with unit-diagonal L.
    for (let i = 0; i < n; i += 1) {
      let sum = b[i]!;
      const row = i * n;
      for (let j = 0; j < i; j += 1) sum -= a[row + j]! * b[j]!;
      b[i] = sum;
    }
    // Back substitution with U.
    for (let i = n - 1; i >= 0; i -= 1) {
      let sum = b[i]!;
      const row = i * n;
      for (let j = i + 1; j < n; j += 1) sum -= a[row + j]! * b[j]!;
      b[i] = sum / a[row + i]!;
    }
  }
}

const SPLITTER = 134217729; // 2^27 + 1

/** a·b as an exact unevaluated sum [product, error] (Dekker). */
function twoProduct(a: number, b: number): [number, number] {
  const p = a * b;
  let t = SPLITTER * a;
  const ah = t - (t - a);
  const al = a - ah;
  t = SPLITTER * b;
  const bh = t - (t - b);
  const bl = b - bh;
  return [p, al * bl - (p - ah * bh - al * bh - ah * bl)];
}
