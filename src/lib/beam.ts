export type Beam = {
  /** Between supports, in m. */
  length: number;
  /** Uniform, in kN/m. */
  load: number;
  /** At one point, in kN. */
  pointLoad: number;
  /** From the left support to the point load, in m. */
  pointAt: number;
  /** Elastic modulus, in GPa. */
  modulus: number;
  /** Second moment of area, in cm⁴. */
  inertia: number;
};

/** The deflection may be the length divided by one of these. */
export const DEFLECTION_LIMITS = [300, 400, 500] as const;
export type DeflectionLimit = (typeof DEFLECTION_LIMITS)[number];

/** The computer rounds the last digits: without this, a beam exactly on its limit could fail. */
const ROUNDING = 1e-9;

/** Where the shear changes its sign: there the bending moment is the largest. */
function findMomentAt({ load: q, pointLoad: P, pointAt: a }: Beam, left: number) {
  if (P > 0 && left - q * a >= 0 && left - q * a - P <= 0) return a;
  return left - q * a > 0 && P > 0 ? (left - P) / q : left / q;
}

/** The moment never changes its sign, so the slope only goes down: halving finds where it is zero. */
function findDeflectionAt(length: number, slope: (x: number) => number) {
  let [from, to] = [0, length];
  for (let i = 0; i < 60; i++) {
    const middle = (from + to) / 2;
    if (slope(middle) > 0) from = middle;
    else to = middle;
  }
  return (from + to) / 2;
}

/**
 * Forces in kN, moment in kN·m, deflection and limit in mm, positions in m from the left support.
 * The loads are used as given, without safety factors. The effect of each load is added to the other.
 */
export function calculateBeam(beam: Beam, divisor: DeflectionLimit) {
  const { length: L, load: q, pointLoad: P, pointAt: a, modulus, inertia } = beam;
  const b = L - a;
  // GPa to kN/m² is 10⁶, and cm⁴ to m⁴ is 10⁻⁸.
  const stiffness = modulus * 1e6 * inertia * 1e-8;
  const left = (q * L) / 2 + (P * b) / L;
  const right = (q * L) / 2 + (P * a) / L;

  const momentAt = findMomentAt(beam, left);
  const moment = left * momentAt - (q * momentAt ** 2) / 2 - P * Math.max(0, momentAt - a);

  const slope = (x: number) =>
    (q * (L ** 3 - 6 * L * x ** 2 + 4 * x ** 3)) / 24 + (x <= a ? (P * b * (L ** 2 - b ** 2 - 3 * x ** 2)) / (6 * L) : (-P * a * (L ** 2 - a ** 2 - 3 * (L - x) ** 2)) / (6 * L));
  const deflectionAt = findDeflectionAt(L, slope);
  const x = deflectionAt;
  const bend =
    (q * x * (L ** 3 - 2 * L * x ** 2 + x ** 3)) / 24 + (x <= a ? (P * b * x * (L ** 2 - b ** 2 - x ** 2)) / (6 * L) : (P * a * (L - x) * (L ** 2 - a ** 2 - (L - x) ** 2)) / (6 * L));
  const deflection = (bend / stiffness) * 1000;
  const limit = (L / divisor) * 1000;
  return { left, right, shear: Math.max(left, right), moment, momentAt, deflection, deflectionAt, limit, complies: deflection <= limit * (1 + ROUNDING) };
}
