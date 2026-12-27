import { FormationTrailClient } from "@/components/formation/FormationTrailClient";

export const metadata = { title: "Parcours" };

export default function FormationTrailPage() {
  return (
    <section className="hero page-head">
      <p className="eyebrow">New Job</p>
      <FormationTrailClient />
    </section>
  );
}
