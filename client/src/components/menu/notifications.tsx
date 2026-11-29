import type { JSX } from "react";
import { memo } from "react";

import { useActions } from "src/providers/hooks.ts";

import styles from "src/components/menu/index.module.css";

const Notifications = memo(function Notifications(): JSX.Element {
  const actions = useActions();

  const onUnsupportedClick = (): void => {
    actions.toastErr("Feature Unavailable");
  };

  return (
    <ul className={styles.menuBar}>
      <li className={styles.menuBarHeader}>
        Notifications
        <i className={`fa fa-globe ${styles.menuBarItemIcon}`} />
      </li>
      <li className={styles.menuBarDivider} />
      <li>
        <div className={styles.menuBarItem} onClick={onUnsupportedClick}>
          File name mismatches
          <i className={`fa fa-file-text ${styles.menuBarItemIcon}`} />
        </div>
      </li>
      <li>
        <div className={styles.menuBarItem} onClick={onUnsupportedClick}>
          Missing metadata
          <i className={`fa fa-tags ${styles.menuBarItemIcon}`} />
        </div>
      </li>
      <li>
        <div className={styles.menuBarItem} onClick={onUnsupportedClick}>
          Missing files
          <i className={`fa fa-file-o ${styles.menuBarItemIcon}`} />
        </div>
      </li>
    </ul>
  );
});

export { Notifications };
