import { notFound } from "next/navigation";
import { entries } from "../../../../generated/registry";

export function generateStaticParams() {
  return entries.map(entry => ({ name: entry.name }));
}

export default async function DemoPage({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const entry = entries.find(item => item.name === name);
  if (!entry) notFound();
  const { Component } = entry;
  return <Component />;
}
