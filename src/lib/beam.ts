export type Beam = {
  /** Between supports, in m. */
  length: number;
  /** Uniform, in kN/m. */
  load: number;
  /** Elastic modulus, in GPa. */
  modulus: number;
  /** Second moment of area, in cm⁴. */
  inertia: number;
};

/** The deflection may be the length divided by one of these. */
export const DEFLECTION_LIMITS = [300, 400, 500] as const;
export type DeflectionLimit = (typeof DEFLECTION_LIMITS)[number];

/** Forces in kN, moment in kN·m, deflection and limit in mm. The load is used as given, without safety factors. */
export function calculateBeam({ length, load, modulus, inertia }: Beam, divisor: DeflectionLimit) {
  // GPa to kN/m² is 10⁶, and cm⁴ to m⁴ is 10⁻⁸.
  const stiffness = modulus * 1e6 * inertia * 1e-8;
  const reaction = (load * length) / 2;
  const deflection = ((5 * load * length ** 4) / (384 * stiffness)) * 1000;
  const limit = (length / divisor) * 1000;
  return { reaction, shear: reaction, moment: (load * length ** 2) / 8, deflection, limit, complies: deflection <= limit };
}

const MAX = 1e9;

/** Reads "5,5" or "5.5". "1.500" could be 1500 or 1,5, so it is a problem and not a guess. */
export function readPositive(text: string): { value: number } | { problem: "not-positive" | "thousands" | "too-big" } {
  const written = text.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(written)) return { problem: "thousands" };
  const value = /^\d+([.,]\d*)?$/.test(written) ? Number(written.replace(",", ".")) : 0;
  if (value === 0) return { problem: "not-positive" };
  return value > MAX ? { problem: "too-big" } : { value };
}
