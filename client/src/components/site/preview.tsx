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
    <div className={styles.siteMainRight}>
      <div className={styles.siteMainBrowser}>
        <div className={styles.siteMainBrowserBar}>
          <div className={styles.siteMainBrowserClose} />
          <div className={styles.siteMainBrowserMin} />
          <div className={styles.siteMainBrowserMax} />
        </div>
        <img src={imgSrc} className={styles.siteMainBrowserImg} />
      </div>
    </div>
  );
});

export { Preview };
