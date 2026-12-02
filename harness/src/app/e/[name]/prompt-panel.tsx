"use client";

import { useRef, useState } from "react";
import styles from "../../gallery.module.css";

export function PromptPanel({ name, prompt }: { name: string; prompt: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus("copied");
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus("manual");
    }
  }

  return (
    <section className={styles.prompt} aria-labelledby="prompt-heading">
      <div className={styles.panelHead}>
        <h2 id="prompt-heading">Prompt</h2>
        <button type="button" onClick={copyPrompt}>Salin prompt</button>
      </div>
      <textarea ref={field} readOnly value={prompt} aria-labelledby="prompt-heading" lang="en" rows={12} spellCheck={false} />
      <p className={styles.copyStatus} role="status">
        {status === "copied" && "Prompt disalin."}
        {status === "manual" && "Penyalinan otomatis gagal. Salin teks yang sudah dipilih."}
      </p>
      <p className={styles.command}>Claude Code <code>/frontend-master:{name}</code></p>
    </section>
  );
}
