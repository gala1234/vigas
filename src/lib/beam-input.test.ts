import { describe, expect, test } from "vitest";
import { EXAMPLE, readInputs, readPositive } from "./beam-input";

describe("a number that a person writes", () => {
  test.each([["5", 5], ["5,5", 5.5], ["5.5", 5.5], [" 0,25 ", 0.25], ["5,", 5], ["0.250", 0.25], ["1234.567", 1234.567], ["1,943", 1.943]])("%s is a number", (text, value) => expect(readPositive(text)).toEqual({ value }));
  test.each(["", " ", "0", "0,0", "-3", "abc", "5 m", "1e3", "Infinity"])("%j is not one", (text) => expect(readPositive(text)).toEqual({ problem: "not-positive" }));
  test.each(["1.500", "1.943,5", "12.000", "1.000.000"])("%j may have thousands, so it is not guessed", (text) => expect(readPositive(text)).toEqual({ problem: "thousands" }));
  test.each(["1000000001", "9".repeat(400)])("%j is out of any beam", (text) => expect(readPositive(text)).toEqual({ problem: "too-big" }));
});

describe("the data of the beam", () => {
  const read = (change: Partial<typeof EXAMPLE>) => readInputs({ ...EXAMPLE, ...change });

  test.each(["", "0", "0,0"])("a load may be %j when there is another", (none) => {
    expect(read({ load: none, pointLoad: "20" }).beam).toMatchObject({ load: 0, pointLoad: 20 });
    expect(read({ pointLoad: none }).beam).toMatchObject({ load: 10, pointLoad: 0 });
  });

  test("without any load there is no beam, and it says so", () => expect(read({ load: "0", pointLoad: "" })).toEqual({ beam: null, problems: {}, noLoad: true }));

  test.each(["0", "5", "6", "", "2.000", "-1"])("a load at %j is not between the supports", (pointAt) => {
    const { beam, problems } = read({ pointLoad: "20", pointAt });
    expect(beam).toBeNull();
    expect(Object.keys(problems)).toEqual(["pointAt"]);
  });

  test("without a point load, its distance is not looked at", () => expect(read({ pointLoad: "0", pointAt: "99" }).problems).toEqual({}));
  test("a load that is not a number is a problem", () => expect(Object.keys(read({ load: "-1", pointLoad: "1.500" }).problems)).toEqual(["load", "pointLoad"]));

  test("a load may be 0, so its message does not ask for more than 0", () => expect(read({ load: "abc" }).problems.load).toBe("Escribe un número, por ejemplo 5 o 5,5. Puede ser 0 si no hay carga."));
  test("the message says the length as a number", () => expect(read({ length: "05,", pointLoad: "20", pointAt: "6" }).problems.pointAt).toContain("menos de 5 m."));
  test("with a wrong length, the distance is not blamed", () => expect(Object.keys(read({ length: "abc", pointLoad: "20", pointAt: "6" }).problems)).toEqual(["length"]));
});
