"use client";

import { useState } from "react";
import { calculateBeam, DEFLECTION_LIMITS, readPositive, type Beam, type DeflectionLimit } from "@/lib/beam";

const FIELDS: { name: keyof Beam; symbol: string; label: string; unit: string; help: string }[] = [
  { name: "length", symbol: "L", label: "Luz entre apoyos", unit: "m", help: "Distancia entre los dos apoyos." },
  { name: "load", symbol: "q", label: "Carga repartida", unit: "kN/m", help: "Se usa tal cual, sin mayorar." },
  { name: "modulus", symbol: "E", label: "Módulo elástico", unit: "GPa", help: "Rigidez del material. Acero: 210." },
  { name: "inertia", symbol: "I", label: "Inercia del perfil", unit: "cm⁴", help: "La da el catálogo del perfil." },
];
const EXAMPLE: Record<keyof Beam, string> = { length: "5", load: "10", modulus: "210", inertia: "1943" };

const PROBLEMS = {
  "not-positive": "Escribe un número mayor que cero, por ejemplo 5 o 5,5.",
  thousands: "Escríbelo sin punto de miles: 1500 o, si es un decimal, 1,5.",
  "too-big": "Es demasiado grande para una viga. Revisa la unidad.",
};

/** A small value keeps two significant digits, so that it is never shown as 0. */
const format = (value: number, digits: number, minimum = 0) =>
  new Intl.NumberFormat("es-ES", value !== 0 && value < 10 ** -digits ? { maximumSignificantDigits: 2 } : { minimumFractionDigits: minimum, maximumFractionDigits: digits }).format(value);
const mm = (value: number) => `${format(value, 1, 1)} mm`;

function readBeam(texts: Record<keyof Beam, string>): Beam | null {
  const [length, load, modulus, inertia] = [texts.length, texts.load, texts.modulus, texts.inertia].map(readPositive);
  return "value" in length && "value" in load && "value" in modulus && "value" in inertia ? { length: length.value, load: load.value, modulus: modulus.value, inertia: inertia.value } : null;
}

export function BeamCalculator() {
  const [texts, setTexts] = useState(EXAMPLE);
  const [divisor, setDivisor] = useState<DeflectionLimit>(300);
  const beam = readBeam(texts);

  return (
    <div className="grid items-start gap-8 md:grid-cols-2">
      <form className="grid gap-5" onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map(({ name, symbol, label, unit, help }) => {
          const read = readPositive(texts[name]);
          const problem = "problem" in read ? PROBLEMS[read.problem] : null;
          return (
            <div key={name}>
              <label htmlFor={name} className="font-medium">
                {label} <span className="text-muted">({symbol})</span>
              </label>
              <div className={`mt-1 flex items-center rounded-lg border bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${problem ? "border-bad" : "border-field"}`}>
                <input
                  id={name}
                  value={texts[name]}
                  onChange={(event) => setTexts({ ...texts, [name]: event.target.value })}
                  inputMode="decimal"
                  autoComplete="off"
                  aria-invalid={problem !== null}
                  aria-describedby={`${name}-unit ${name}-help`}
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-lg tabular-nums outline-none"
                />
                <span id={`${name}-unit`} className="px-3 text-muted">{unit}</span>
              </div>
              <p id={`${name}-help`} className={`mt-1 text-sm ${problem ? "text-bad" : "text-muted"}`}>
                {problem ?? help}
              </p>
            </div>
          );
        })}
        <fieldset>
          <legend className="font-medium">Límite de deformación</legend>
          <div className="mt-2 flex gap-2">
            {DEFLECTION_LIMITS.map((limit) => (
              <label key={limit} className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-field bg-surface py-3 has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-accent">
                <input type="radio" name="limit" checked={divisor === limit} onChange={() => setDivisor(limit)} className="accent-accent" />
                {`L/${limit}`}
              </label>
            ))}
          </div>
        </fieldset>
      </form>
      <div>
        <p role="status" className="sr-only">
          {beam ? (calculateBeam(beam, divisor).complies ? "Cumple" : "No cumple") : "Sin resultado: hay datos por corregir"}
        </p>
        {beam ? <Results beam={beam} divisor={divisor} /> : <p className="rounded-xl border border-line p-5 text-muted">Corrige los datos marcados para ver el resultado.</p>}
        <p className="mt-4 text-sm text-muted">Para aprender. No sustituye el cálculo de un técnico competente.</p>
      </div>
    </div>
  );
}

function Results({ beam, divisor }: { beam: Beam; divisor: DeflectionLimit }) {
  const { reaction, shear, moment, deflection, limit, complies } = calculateBeam(beam, divisor);
  const rows = [
    ["Reacción en cada apoyo", `${format(reaction, 2)} kN`],
    ["Cortante máximo", `${format(shear, 2)} kN`],
    ["Momento máximo", `${format(moment, 2)} kN·m`],
    ["Flecha máxima", mm(deflection)],
    [`Límite L/${divisor}`, mm(limit)],
  ];
  return (
    <section aria-label="Resultados" className="rounded-xl border border-line bg-surface p-5">
      <p className={`text-xl font-semibold ${complies ? "text-good" : "text-bad"}`}>{complies ? "Cumple el límite de deformación" : "No cumple el límite de deformación"}</p>
      <p className="mt-1">{complies ? `Quedan ${mm(limit - deflection)} hasta el límite.` : `Se pasa ${mm(deflection - limit)}.`}</p>
      <dl className="mt-5 divide-y divide-line">
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 py-3">
            <dt className="text-muted">{name}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">{`Con L = ${format(beam.length, 6)} m, q = ${format(beam.load, 6)} kN/m, E = ${format(beam.modulus, 6)} GPa e I = ${format(beam.inertia, 6)} cm⁴. Solo se comprueba la deformación, no la resistencia.`}</p>
    </section>
  );
}
