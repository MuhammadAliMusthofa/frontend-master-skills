import { entries } from "../generated/registry";
import styles from "./gallery.module.css";

export default function Home() {
  const categories = [...new Set(entries.map(entry => entry.category))].sort();

  return (
    <main className={styles.gallery}>
      <div className={styles.container}>
        <header className={styles.intro}>
          <h1>Frontend Master</h1>
          <p>{entries.length} demo interaktif dengan prompt yang siap disalin.</p>
        </header>
        <nav className={styles.categories} aria-label="Kategori demo" lang="en">
          {categories.map(category => <a key={category} href={`#${category}`}>{category}</a>)}
        </nav>
        {categories.map(category => (
          <section className={styles.category} key={category} id={category} lang="en">
            <h2>{category}</h2>
            <ul>
              {entries.filter(entry => entry.category === category).map(entry => (
                <li key={entry.name}>
                  <a href={`/e/${entry.name}`}>
                    <strong>{entry.name}</strong>
                    <span>{entry.description}</span>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
