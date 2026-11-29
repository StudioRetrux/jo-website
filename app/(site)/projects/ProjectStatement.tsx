import ProjectText from "./ProjectText";
import ParallaxImage from "./ParallaxImage";
import { SIZES } from "../assets";
import styles from "./[slug]/projectDetail.module.css";

// ponytail: fixed copy like the hero and about — one line to swap for CMS props later.
export default function ProjectStatement({ image, alt }: { image: string; alt: string }) {
  return (
    <section className={styles.statement}>
      <ParallaxImage
        src={image}
        alt={alt}
        sizes={SIZES.full}
        className={styles.statementImage}
      />
      <ProjectText as="p" className={styles.statementText}>
        Designed to efficiently make the experience not intimidating for everyone
        including kids
      </ProjectText>
    </section>
  );
}
