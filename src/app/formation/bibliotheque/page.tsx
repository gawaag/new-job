import { FormationLibraryClient } from "@/components/formation/FormationLibraryClient";

export const metadata = { title: "Bibliothèque" };

export default function FormationLibraryPage() {
  return (
    <section className="hero page-head">
      <p className="eyebrow">New Job</p>
      <FormationLibraryClient />
    </section>
  );
}
