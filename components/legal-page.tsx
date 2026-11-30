import type { ReactNode } from "react";
import { business } from "@/lib/business";
import styles from "./legal-page.module.css";

export default function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className={styles.page}>
      <header className={styles.head}>
        <h1>{title}</h1>
        <p className={styles.updated}>Last updated {business.lastUpdated}</p>
      </header>
      <div className={styles.body}>{children}</div>
    </main>
  );
}
