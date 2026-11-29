"use client";

import ProjectText from "./ProjectText";
import { useState } from "react";
import Image from "next/image";
import { STEPS, SLOW } from "./ProjectProgress";
import styles from "./projectProgressMobile.module.css";

/**
 * Progress on a phone: one column, and the steps are an accordion.
 *
 * Deliberately NOT the desktop version. That one pairs a sticky step list with a
 * scrolling column of blocks, and the whole interaction needs two columns to exist.
 */
export default function ProjectProgressMobile({ images }: { images: string[] }) {
  const [open, setOpen] = useState(0);

  return (
    <section className={styles.progress}>
      <ProjectText duration={SLOW} as="h2" className={styles.title}>Progress</ProjectText>
      <ProjectText duration={SLOW} as="p" className={styles.subtitle}>
        Carefully observe the regular routines of their dental clients
      </ProjectText>
      <span className={styles.rule} aria-hidden="true" />
      <ol className={styles.list}>
        {STEPS.map((step, i) => (
          <li className={styles.step} key={step.title}>
            <button
              type="button"
              className={`${styles.stepButton} ${i === open ? styles.stepButtonOpen : ""}`}
              aria-expanded={i === open}
              onClick={() => setOpen(i === open ? -1 : i)}
            >
              {/* same left-to-right wipe as the work page list rows */}
              <span className={styles.stepBg} aria-hidden="true" />
              <ProjectText duration={SLOW} as="span" className={styles.num}>{String(i + 1).padStart(2, "0")}</ProjectText>
              <ProjectText duration={SLOW} as="span" className={styles.stepTitle}>{step.title}</ProjectText>
            </button>
            {/* always mounted: 0fr→1fr is what animates the height, and there's nothing
                to transition from if the panel only exists while open */}
            <div className={`${styles.panelWrap} ${i === open ? styles.panelWrapOpen : ""}`}>
              <div className={styles.panel}>
                <div className={styles.image}>
                  <Image src={images[i]} alt={step.title} fill sizes="100vw" />
                </div>
                <ProjectText duration={SLOW} as="p" className={styles.caption}>{step.caption}</ProjectText>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
