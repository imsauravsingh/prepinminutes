import { PrepWorkflow } from "@/components/workflow/PrepWorkflow";
import { releaseWorkflow } from "@/components/workflow/releaseWorkflow";
import styles from "./page.module.css";

export const metadata = { title: "PrepWorkflow", robots: { index: false } };

/** The engine's own demo. */
export default function PrepWorkflowLab() {
  return (
    <main className={styles.page}>
      <h1>{releaseWorkflow.title}</h1>
      <p>One running system at four zoom levels. Choose a level, or select a part to find it in the picture.</p>
      <PrepWorkflow spec={releaseWorkflow} />
    </main>
  );
}
