import { notFound } from "next/navigation";
import { entries } from "../../../generated/registry";
import styles from "../../gallery.module.css";
import { PromptPanel } from "./prompt-panel";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return entries.map(entry => ({ name: entry.name }));
}

export async function generateMetadata({ params }: Props) {
  const { name } = await params;
  const entry = entries.find(item => item.name === name);
  if (entry) return { title: entry.name, description: entry.description };
}

export default async function EntryPage({ params }: Props) {
  const { name } = await params;
  const entry = entries.find(item => item.name === name);
  if (!entry) notFound();
  const demoPath = `/e/${entry.name}/demo`;

  return (
    <main className={styles.gallery}>
      <div className={styles.container}>
        <a className={styles.back} href="/">Kembali ke katalog</a>
        <header className={styles.intro}>
          <h1 lang="en">{entry.name}</h1>
          <p lang="en">{entry.description}</p>
        </header>
        <div className={styles.detail}>
          <section aria-labelledby="demo-heading">
            <div className={styles.panelHead}>
              <h2 id="demo-heading">Demo interaktif</h2>
              <a href={demoPath} target="_blank" rel="noopener">Buka di tab baru</a>
            </div>
            <iframe className={styles.demo} src={demoPath} title={`Demo ${entry.name}`} />
          </section>
          <PromptPanel prompt={entry.prompt} name={entry.name} />
        </div>
      </div>
    </main>
  );
}
