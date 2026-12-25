import { describe, expect, test } from "vitest";
import { calculateBeam, type Beam } from "./beam";

describe("a simply supported beam with a uniform load", () => {
  const beam = { length: 5, load: 10, pointLoad: 0, pointAt: 0, modulus: 210 };

  test("the example of the spec that does not comply", () => {
    const result = calculateBeam({ ...beam, inertia: 1943 }, 300);
    expect(result.left).toBeCloseTo(25, 6);
    expect(result.right).toBeCloseTo(25, 6);
    expect(result.momentAt).toBeCloseTo(2.5, 6);
    expect(result.deflectionAt).toBeCloseTo(2.5, 6);
    expect(result.shear).toBeCloseTo(25, 6);
    expect(result.moment).toBeCloseTo(31.25, 6);
    expect(result.deflection).toBeCloseTo(19.945, 3);
    expect(result.limit).toBeCloseTo(16.667, 3);
    expect(result.complies).toBe(false);
  });

  test("the example of the spec that complies", () => {
    const result = calculateBeam({ ...beam, inertia: 3892 }, 300);
    expect(result.deflection).toBeCloseTo(9.957, 3);
    expect(result.complies).toBe(true);
  });

  test("a stricter limit can change the answer", () => {
    const strict = { ...beam, inertia: 3000 };
    expect(calculateBeam(strict, 300).complies).toBe(true);
    expect(calculateBeam(strict, 500).complies).toBe(false);
  });

  test("the formula agrees with integrating the bending moment twice", () => {
    // Independent of 5qL⁴/(384EI): deflection in the middle by the unit load method, summed in small steps.
    const [L, q, EI] = [5, 10, 210e6 * 1943e-8];
    const steps = 20000;
    let sum = 0;
    for (let i = 0; i < steps; i++) {
      const x = ((i + 0.5) * L) / steps;
      sum += (((q * x * (L - x)) / 2) * (Math.min(x, L - x) / 2) * L) / steps;
    }
    expect(calculateBeam({ ...beam, inertia: 1943 }, 300).deflection).toBeCloseTo((sum / EI) * 1000, 4);
  });
});

describe("a point load", () => {
  const beam: Beam = { length: 5, load: 10, pointLoad: 20, pointAt: 2, modulus: 210, inertia: 3892 };

  test("the example of the spec", () => {
    const result = calculateBeam(beam, 300);
    expect([result.left, result.right, result.shear]).toEqual([37, 33, 37]);
    expect(result.moment).toBeCloseTo(54, 9);
    expect(result.momentAt).toBeCloseTo(2, 9);
    expect(result.deflection).toBeCloseTo(15.98326, 4);
    expect(result.deflectionAt).toBeCloseTo(2.4417, 3);
    expect(result.complies).toBe(true);
  });

  test("the largest moment is not always under the load", () => {
    const result = calculateBeam({ ...beam, pointAt: 1 }, 300);
    expect(result.moment).toBeCloseTo(42.05, 9);
    expect(result.momentAt).toBeCloseTo(2.1, 9);
  });

  test("alone, in the middle: PL/4 and PL³/48EI", () => {
    const result = calculateBeam({ ...beam, load: 0, pointAt: 2.5 }, 300);
    expect(result.moment).toBeCloseTo(25, 9);
    expect(result.deflection).toBeCloseTo(((20 * 125) / (48 * 210e6 * 3892e-8)) * 1000, 9);
  });

  test("a load and its mirror", () => {
    const [one, other] = [1.3, 3.7].map((pointAt) => calculateBeam({ ...beam, pointAt }, 300));
    expect(other.left).toBeCloseTo(one.right, 9);
    expect(other.right).toBeCloseTo(one.left, 9);
    expect(other.moment).toBeCloseTo(one.moment, 9);
    expect(other.momentAt).toBeCloseTo(5 - one.momentAt, 9);
    expect(other.deflection).toBeCloseTo(one.deflection, 9);
    expect(other.deflectionAt).toBeCloseTo(5 - one.deflectionAt, 6);
  });

  test("exactly on the limit it complies, as in the first version", () =>
    expect(calculateBeam({ length: 8.5, load: 20, pointLoad: 0, pointAt: 0, modulus: 12.5, inertia: 383828.125 }, 300).complies).toBe(true));

  test("no point load: where it is does not matter", () => {
    expect(calculateBeam({ ...beam, pointLoad: 0, pointAt: 1 }, 300)).toEqual(calculateBeam({ ...beam, pointLoad: 0, pointAt: 4 }, 300));
  });

  test.each([[5, 10, 20, 0.4], [7.3, 0, 12, 6.9], [3, 2, 80, 1.1], [12, 6, 1, 11]])("L=%d q=%d P=%d a=%d agrees with adding up the curvature", (length, load, pointLoad, pointAt) => {
    const result = calculateBeam({ ...beam, length, load, pointLoad, pointAt }, 300);
    // Independent of the formulas of the deflection: integrates M/EI twice along the beam.
    const steps = 20000;
    const h = length / steps;
    const EI = 210e6 * 3892e-8;
    const left = (load * length) / 2 + (pointLoad * (length - pointAt)) / length;
    let [slope, bend, largest, largestAt] = [0, 0, 0, 0];
    const line = [0];
    for (let i = 0; i < steps; i++) {
      const x = (i + 0.5) * h;
      const moment = left * x - (load * x * x) / 2 - (x > pointAt ? pointLoad * (x - pointAt) : 0);
      if (moment > largest) [largest, largestAt] = [moment, x];
      bend += (slope + (moment / EI) * (h / 2)) * h;
      slope += (moment / EI) * h;
      line.push(bend);
    }
    const shape = line.map((value, i) => (bend * i) / steps - value);
    const deflection = Math.max(...shape) * 1000;
    expect(Math.abs(result.momentAt - largestAt)).toBeLessThan(length / 1000);
    expect(Math.abs(result.deflectionAt - shape.indexOf(Math.max(...shape)) * h)).toBeLessThan(length / 100);
    expect(Math.abs(result.deflection - deflection) / deflection).toBeLessThan(1e-5);
    expect(Math.abs(result.moment - largest) / largest).toBeLessThan(1e-3);
  });
});
