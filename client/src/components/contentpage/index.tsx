import type { JSX, ReactNode } from "react";
import { memo } from "react";

import { useLayout, usePlaying, useSidebar } from "src/providers/hooks.ts";

import styles from "src/components/contentpage/index.module.css";

interface ContentPageProps {
  title: string;
  children?: ReactNode;
}

const ContentPage = memo(function ContentPage({
  title,
  children,
}: ContentPageProps): JSX.Element {
  const layout = useLayout();
  const sidebar = useSidebar();
  const playing = usePlaying();
  const isSliderVisible = playing.track != null;

  const classNames = [styles["contentpage-container"]];
  /* Usually, transitions are enabled on this element. However,
   * disable the transitions when moving from layouts, so that
   * the element can snap into place. Adding a new transition
   * for this case would conflict with the current one, so handle
   * it programmatically (no pure-CSS solution available AFAIK) */
  if (layout > 1) {
    classNames.push(styles["contentpage-container-transition"]);
  }
  classNames.push(
    sidebar
      ? styles["contentpage-container-wide"]
      : styles["contentpage-container-narrow"],
  );
  if (isSliderVisible) {
    classNames.push(styles["contentpage-container-player-visible"]);
  }
  return (
    <div className={classNames.join(" ")}>
      <div className={styles["contentpage-panel"]}>
        <div className={styles["contentpage-title"]}>
          <h1>{title}</h1>
        </div>
        {children}
      </div>
    </div>
  );
});

export { ContentPage };
