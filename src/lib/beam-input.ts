import type { Beam } from "./beam";

type Texts = Record<keyof Beam, string>;

export const EXAMPLE: Texts = { length: "5", load: "10", pointLoad: "0", pointAt: "2", modulus: "210", inertia: "1943" };

const PROBLEMS = {
  "not-positive": "Escribe un número mayor que cero, por ejemplo 5 o 5,5.",
  "not-load": "Escribe un número, por ejemplo 5 o 5,5. Puede ser 0 si no hay carga.",
  thousands: "Escríbelo sin punto de miles: 1500 o, si es un decimal, 1,5.",
  "too-big": "Es demasiado grande para una viga. Revisa la unidad.",
};
const MAX = 1e9;

/** Reads "5,5" or "5.5". "1.500" could be 1500 or 1,5, so it is a problem and not a guess. */
export function readPositive(text: string): { value: number } | { problem: keyof typeof PROBLEMS } {
  const written = text.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(written)) return { problem: "thousands" };
  const value = /^\d+([.,]\d*)?$/.test(written) ? Number(written.replace(",", ".")) : 0;
  if (value === 0) return { problem: "not-positive" };
  return value > MAX ? { problem: "too-big" } : { value };
}

const isNone = (text: string) => /^(0+([.,]0*)?)?$/.test(text.trim());

/** The beam, or what is wrong with each piece of data. A load may be 0 or empty, but not both. */
export function readInputs(texts: Texts): { beam: Beam | null; problems: Partial<Texts>; noLoad: boolean } {
  const problems: Partial<Texts> = {};
  const read = (name: keyof Beam) => {
    const result = readPositive(texts[name]);
    if ("value" in result) return result.value;
    problems[name] = PROBLEMS[result.problem];
    return 0;
  };
  const readLoad = (name: "load" | "pointLoad") => {
    if (isNone(texts[name])) return 0;
    const value = read(name);
    if (problems[name] === PROBLEMS["not-positive"]) problems[name] = PROBLEMS["not-load"];
    return value;
  };

  const length = read("length");
  const load = readLoad("load");
  const pointLoad = readLoad("pointLoad");
  const pointAt = pointLoad > 0 ? read("pointAt") : 0;
  if (length > 0 && pointLoad > 0 && (pointAt === 0 || pointAt >= length) && problems.pointAt !== PROBLEMS.thousands)
    problems.pointAt = `Tiene que estar entre los apoyos: más de 0 y menos de ${String(length).replace(".", ",")} m.`;
  const beam = { length, load, pointLoad, pointAt, modulus: read("modulus"), inertia: read("inertia") };
  const noLoad = isNone(texts.load) && isNone(texts.pointLoad);
  return { beam: Object.keys(problems).length > 0 || noLoad ? null : beam, problems, noLoad };
}
