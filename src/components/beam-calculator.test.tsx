import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { BeamCalculator } from "./beam-calculator";

const write = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const results = () => screen.queryByRole("region", { name: "Resultados" });

describe("the calculator", () => {
  test("starts with the example of the spec, and says that it does not comply and by how much", () => {
    render(<BeamCalculator />);
    const text = results()?.textContent;
    for (const part of ["25 kN", "31,25 kN·m", "19,9 mm", "16,7 mm", "No cumple", "3,3 mm"]) expect(text).toContain(part);
  });

  test("a stiffer beam complies", () => {
    render(<BeamCalculator />);
    write(/inercia/i, "3892");
    expect(results()?.textContent).toContain("10,0 mm");
    expect(results()?.textContent).toMatch(/Cumple/);
  });

  test("the limit changes the answer", () => {
    render(<BeamCalculator />);
    write(/inercia/i, "3000");
    expect(results()?.textContent).toMatch(/Cumple/);
    fireEvent.click(screen.getByLabelText("L/500"));
    expect(results()?.textContent).toMatch(/No cumple/);
  });

  test.each(["", "0", "-1", "hola"])("with %j it explains it next to the field and shows no result", (value) => {
    render(<BeamCalculator />);
    write(/luz/i, value);
    const field = screen.getByLabelText(/luz/i);
    const described = (field.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(described).toMatch(/número mayor que cero/);
    expect(results()).toBeNull();
  });

  test("accepts a comma or a point, and says how it read the data", () => {
    render(<BeamCalculator />);
    write(/luz/i, "5,5");
    const comma = results()?.textContent;
    write(/luz/i, "5.5");
    expect(results()?.textContent).toBe(comma);
    expect(comma).toContain("L = 5,5 m");
  });

  test("the warning is there with and without results", () => {
    render(<BeamCalculator />);
    const warning = "Para aprender. No sustituye el cálculo de un técnico competente.";
    expect(results()).not.toBeNull();
    expect(screen.getByText(warning)).toBeTruthy();
    write(/luz/i, "");
    expect(results()).toBeNull();
    expect(screen.getByText(warning)).toBeTruthy();
  });

  test.each([[/luz/i, "m"], [/carga repartida/i, "kN/m"], [/carga puntual/i, "kN"], [/módulo/i, "GPa"], [/inercia/i, "cm⁴"]])("%s: its unit is announced, and a bad value hides the results", (label, unit) => {
    render(<BeamCalculator />);
    const described = (screen.getByLabelText(label).getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent);
    expect(described).toContain(unit);
    write(label, "-1");
    expect(results()).toBeNull();
  });

  test("a load of 1.500 is not read as 1,5: it asks", () => {
    render(<BeamCalculator />);
    write(/carga repartida/i, "1.500");
    expect(results()).toBeNull();
    expect(screen.getByText(/sin punto de miles/)).toBeTruthy();
  });

  test.each([["2325", /No cumple.*Se pasa 0,00\d+ mm/], ["2326", /Cumple.*Quedan 0,00\d+ mm/]])("next to the limit, with I = %s, it does not say 0", (inertia, text) => {
    render(<BeamCalculator />);
    write(/inercia/i, inertia);
    expect(results()?.textContent).toMatch(text);
  });

  test("a small result is not shown as 0", () => {
    render(<BeamCalculator />);
    write(/luz/i, "0,5");
    write(/carga repartida/i, "0,001");
    expect(results()?.textContent).toContain("0,00025 kN");
    expect(results()?.textContent).not.toMatch(/[^\d,]0(,0+)? (kN|mm)/);
  });

  test("L/400", () => {
    render(<BeamCalculator />);
    fireEvent.click(screen.getByLabelText("L/400"));
    expect(results()?.textContent).toContain("12,5 mm");
  });

  test("the example of the spec with a point load", () => {
    render(<BeamCalculator />);
    write(/inercia/i, "3892");
    write(/carga puntual/i, "20");
    write(/distancia/i, "2");
    const text = results()?.textContent;
    for (const part of ["37 kN", "33 kN", "54 kN·m", "a 2,00 m", "16,0 mm", "a 2,44 m", "P = 20 kN", "a = 2 m"]) expect(text).toContain(part);
    expect(text).toMatch(/Cumple/);
  });

  test("a point load outside the beam is explained next to its distance", () => {
    render(<BeamCalculator />);
    write(/carga puntual/i, "20");
    write(/distancia/i, "5");
    expect(results()).toBeNull();
    expect(screen.getByText("Tiene que estar entre los apoyos: más de 0 y menos de 5 m.")).toBeTruthy();
  });

  test("without any load it asks for one", () => {
    render(<BeamCalculator />);
    write(/carga repartida/i, "");
    expect(results()).toBeNull();
    expect(screen.getAllByText("Escribe al menos una carga, repartida o puntual.")).toHaveLength(2);
    expect(screen.getByRole("status").textContent).toContain("Escribe al menos una carga");
  });

  test("a position next to a support is not shown on it", () => {
    render(<BeamCalculator />);
    write(/carga repartida/i, "0");
    write(/carga puntual/i, "20");
    write(/distancia/i, "4,999");
    expect(results()?.textContent).toContain("a 4,999 m");
  });

  test("exactly on the limit it says so", () => {
    render(<BeamCalculator />);
    for (const [label, value] of [[/luz/i, "8,5"], [/carga repartida/i, "20"], [/módulo/i, "12,5"], [/inercia/i, "383828,125"]] as const) write(label, value);
    expect(results()?.textContent).toContain("Está justo en el límite.");
  });
});
