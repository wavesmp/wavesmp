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
    <ul className={styles["menu-bar"]}>
      <li className={styles["menu-bar-header"]}>
        Notifications
        <i className={`fa fa-globe ${styles["menu-bar-item-icon"]}`} />
      </li>
      <li className={styles["menu-bar-divider"]} />
      <li>
        <div className={styles["menu-bar-item"]} onClick={onUnsupportedClick}>
          File name mismatches
          <i className={`fa fa-file-text ${styles["menu-bar-item-icon"]}`} />
        </div>
      </li>
      <li>
        <div className={styles["menu-bar-item"]} onClick={onUnsupportedClick}>
          Missing metadata
          <i className={`fa fa-tags ${styles["menu-bar-item-icon"]}`} />
        </div>
      </li>
      <li>
        <div className={styles["menu-bar-item"]} onClick={onUnsupportedClick}>
          Missing files
          <i className={`fa fa-file-o ${styles["menu-bar-item-icon"]}`} />
        </div>
      </li>
    </ul>
  );
});

export { Notifications };
