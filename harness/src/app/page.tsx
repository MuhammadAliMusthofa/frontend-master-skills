import { entries } from "../generated/registry";
export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">frontend-master harness · {entries.length} entries</h1>
      <ul className="space-y-1">
        {entries.map(e => (<li key={e.name}><a className="underline" href={`/e/${e.name}`}>{e.name}</a></li>))}
      </ul>
    </main>
  );
}
