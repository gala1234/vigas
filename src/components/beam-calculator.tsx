"use client";

import { useState } from "react";
import { calculateBeam, DEFLECTION_LIMITS, type Beam, type DeflectionLimit } from "@/lib/beam";
import { EXAMPLE, readInputs } from "@/lib/beam-input";

const FIELDS: { name: keyof Beam; symbol: string; label: string; unit: string; help: string }[] = [
  { name: "length", symbol: "L", label: "Luz entre apoyos", unit: "m", help: "Distancia entre los dos apoyos." },
  { name: "load", symbol: "q", label: "Carga repartida", unit: "kN/m", help: "En toda la viga. Se usa tal cual, sin mayorar." },
  { name: "pointLoad", symbol: "P", label: "Carga puntual", unit: "kN", help: "En un solo punto. Déjala en 0 si no hay." },
  { name: "pointAt", symbol: "a", label: "Distancia al apoyo izquierdo", unit: "m", help: "Dónde está la carga puntual." },
  { name: "modulus", symbol: "E", label: "Módulo elástico", unit: "GPa", help: "Rigidez del material. Acero: 210." },
  { name: "inertia", symbol: "I", label: "Inercia del perfil", unit: "cm⁴", help: "La da el catálogo del perfil." },
];
/** A small value keeps two significant digits, so that it is never shown as 0. */
const format = (value: number, digits: number, minimum = 0) =>
  new Intl.NumberFormat("es-ES", value !== 0 && value < 10 ** -digits ? { maximumSignificantDigits: 2 } : { minimumFractionDigits: minimum, maximumFractionDigits: digits }).format(value);
const mm = (value: number) => `${format(value, 1, 1)} mm`;
/** With the decimals it needs so that a point next to a support is not shown on it. */
function at(value: number, length: number) {
  const digits = [2, 3, 4, 5].find((n) => Number(value.toFixed(n)) > 0 && Number(value.toFixed(n)) < length) ?? 6;
  return `a ${format(value, digits, 2)} m`;
}
function margin(deflection: number, limit: number) {
  if (Math.abs(limit - deflection) < limit * 1e-6) return "Está justo en el límite.";
  return deflection < limit ? `Quedan ${mm(limit - deflection)} hasta el límite.` : `Se pasa ${mm(deflection - limit)}.`;
}

export function BeamCalculator() {
  const [texts, setTexts] = useState(EXAMPLE);
  const [divisor, setDivisor] = useState<DeflectionLimit>(300);
  const { beam, problems, noLoad } = readInputs(texts);
  const missing = noLoad ? "Escribe al menos una carga, repartida o puntual." : "Corrige los datos marcados para ver el resultado.";

  return (
    <div className="grid items-start gap-8 md:grid-cols-2">
      <form className="grid gap-5" onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map(({ name, symbol, label, unit, help }) => {
          const problem = problems[name];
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
                  aria-invalid={problem !== undefined}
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
          {beam ? (calculateBeam(beam, divisor).complies ? "Cumple" : "No cumple") : missing}
        </p>
        {beam ? <Results beam={beam} divisor={divisor} /> : <p className="rounded-xl border border-line p-5 text-muted">{missing}</p>}
        <p className="mt-4 text-sm text-muted">Para aprender. No sustituye el cálculo de un técnico competente.</p>
      </div>
    </div>
  );
}

function Results({ beam, divisor }: { beam: Beam; divisor: DeflectionLimit }) {
  const { left, right, shear, moment, momentAt, deflection, deflectionAt, limit, complies } = calculateBeam(beam, divisor);
  const rows = [
    ["Reacción izquierda", `${format(left, 2)} kN`],
    ["Reacción derecha", `${format(right, 2)} kN`],
    ["Cortante máximo", `${format(shear, 2)} kN`],
    ["Momento máximo", `${format(moment, 2)} kN·m`, at(momentAt, beam.length)],
    ["Flecha máxima", mm(deflection), at(deflectionAt, beam.length)],
    [`Límite L/${divisor}`, mm(limit)],
  ];
  const data = [`L = ${format(beam.length, 6)} m`, `q = ${format(beam.load, 6)} kN/m`];
  if (beam.pointLoad > 0) data.push(`P = ${format(beam.pointLoad, 6)} kN`, `a = ${format(beam.pointAt, 6)} m`);
  data.push(`E = ${format(beam.modulus, 6)} GPa`);
  return (
    <section aria-label="Resultados" className="rounded-xl border border-line bg-surface p-5">
      <p className={`text-xl font-semibold ${complies ? "text-good" : "text-bad"}`}>{complies ? "Cumple el límite de deformación" : "No cumple el límite de deformación"}</p>
      <p className="mt-1">{margin(deflection, limit)}</p>
      <dl className="mt-5 divide-y divide-line">
        {rows.map(([name, value, where]) => (
          <div key={name} className="flex justify-between gap-4 py-3">
            <dt className="text-muted">{name}</dt>
            <dd className="text-right font-medium tabular-nums">
              {value}
              {where && <span className="block text-sm font-normal text-muted">{where}</span>}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">{`Con ${data.join(", ")} e I = ${format(beam.inertia, 6)} cm⁴. Las posiciones se miden desde el apoyo izquierdo. Solo se comprueba la deformación, no la resistencia.`}</p>
    </section>
  );
}
