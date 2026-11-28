import { notFound } from "next/navigation";
import { entries } from "../../../generated/registry";

export function generateStaticParams() {
  return entries.map(e => ({ name: e.name }));
}

export default async function EntryPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const entry = entries.find(e => e.name === name);
  if (!entry) notFound();
  const { Component } = entry;
  return <Component />;
}
