"use client";

import { useState } from "react";
import { PrepDB } from "@/components/database/PrepDB";
import { cartLesson } from "@/components/database/cartLesson";
import { ORDER_PAGE_SIM } from "@/content/lessons/system-design/database-indexing-optimization";
import styles from "./page.module.css";

export default function PrepDBLab() {
  const [cart, setCart] = useState(true);
  const [playing, setPlaying] = useState(false);
  return <main className={styles.page}>
    <header><h1>PrepDB</h1><p>Follow a query from stored rows to the screen your customer sees.</p></header>
    <div className={styles.controls}>
      <label>Lesson <select value={cart ? "cart" : "paging"} onChange={event => { setCart(event.target.value === "cart"); setPlaying(false); }}>
        <option value="cart">Cart reads and refresh</option>
        <option value="paging">Ordering, paging and transactions</option>
      </select></label>
      <button type="button" aria-pressed={playing} onClick={() => setPlaying(!playing)}>{playing ? "Pause" : "Autoplay"}</button>
    </div>
    <PrepDB key={String(cart)} spec={cart ? cartLesson : ORDER_PAGE_SIM} paused={!playing} speed={1} />
  </main>;
}
