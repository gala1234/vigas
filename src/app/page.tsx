import { BeamCalculator } from "@/components/beam-calculator";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 md:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Viga biapoyada</h1>
      <p className="mt-2 mb-8 max-w-prose text-muted">Una viga sobre dos apoyos con una carga repartida, una puntual o las dos: cuánto trabaja y cuánto se deforma.</p>
      <BeamCalculator />
    </main>
  );
}
