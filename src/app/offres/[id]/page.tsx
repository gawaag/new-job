import { redirect } from "next/navigation";

export function generateStaticParams() {
  return [{ id: "0" }];
}

export default async function LegacyOffrePage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  redirect(`/offre/?id=${id}`);
}
