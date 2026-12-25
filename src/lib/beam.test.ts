import { describe, expect, test } from "vitest";
import { calculateBeam, readPositive } from "./beam";

describe("a simply supported beam with a uniform load", () => {
  const beam = { length: 5, load: 10, modulus: 210 };

  test("the example of the spec that does not comply", () => {
    const result = calculateBeam({ ...beam, inertia: 1943 }, 300);
    expect(result.reaction).toBeCloseTo(25, 6);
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

describe("a number that a person writes", () => {
  test.each([["5", 5], ["5,5", 5.5], ["5.5", 5.5], [" 0,25 ", 0.25], ["5,", 5], ["0.250", 0.25], ["1234.567", 1234.567], ["1,943", 1.943]])("%s is a number", (text, value) => expect(readPositive(text)).toEqual({ value }));
  test.each(["", " ", "0", "0,0", "-3", "abc", "5 m", "1e3", "Infinity"])("%j is not one", (text) => expect(readPositive(text)).toEqual({ problem: "not-positive" }));
  test.each(["1.500", "1.943,5", "12.000", "1.000.000"])("%j may have thousands, so it is not guessed", (text) => expect(readPositive(text)).toEqual({ problem: "thousands" }));
  test.each(["1000000001", "9".repeat(400)])("%j is out of any beam", (text) => expect(readPositive(text)).toEqual({ problem: "too-big" }));
});
