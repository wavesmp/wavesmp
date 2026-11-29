import type { JSX } from "react";
import { memo } from "react";

import styles from "src/components/site/index.module.css";
import wmpDarkImgUrl from "src/components/site/wmp-dark.png";
import wmpLightImgUrl from "src/components/site/wmp-light.png";

interface PreviewProps {
  theme: string;
}

const Preview = memo(function Preview(props: PreviewProps): JSX.Element {
  const { theme } = props;
  const imgSrc = theme === "dark" ? wmpDarkImgUrl : wmpLightImgUrl;
  return (
    <div className={styles["site-main-right"]}>
      <div className={styles["site-main-browser"]}>
        <div className={styles["site-main-browser-bar"]}>
          <div className={styles["site-main-browser-close"]} />
          <div className={styles["site-main-browser-min"]} />
          <div className={styles["site-main-browser-max"]} />
        </div>
        <img src={imgSrc} className={styles["site-main-browser-img"]} />
      </div>
    </div>
  );
});

export { Preview };
