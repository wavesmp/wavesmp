import type { JSX } from "react";
import { memo } from "react";
import { Link, useNavigate } from "react-router";

import { routes } from "src/constants/index.ts";
import { useAccount, useActions } from "src/providers/hooks.ts";

import styles from "src/components/menu/index.module.css";

const UserSettings = memo(function UserSettings(): JSX.Element {
  const navigate = useNavigate();
  const actions = useActions();
  const { user } = useAccount();
  const userName = user?.name;

  const signOut = (): void => {
    void actions.signOut();
    actions.menuReset();
    void navigate("/");
  };

  const onSettingsClick = (): void => {
    actions.menuReset();
  };

  return (
    <ul className={styles["menu-bar"]}>
      <li className={styles["menu-bar-header"]}>
        {userName}
        <i className={`fa fa-user ${styles["menu-bar-item-icon"]}`} />
      </li>
      <li className={styles["menu-bar-divider"]} />
      <li>
        <Link
          className={styles["menu-bar-item"]}
          to={routes.settings}
          onClick={onSettingsClick}
        >
          Account Settings
          <i className={`fa fa-cog ${styles["menu-bar-item-icon"]}`} />
        </Link>
      </li>
      <li>
        <div className={styles["menu-bar-item"]} onClick={signOut}>
          Sign Out
          <i className={`fa fa-sign-out ${styles["menu-bar-item-icon"]}`} />
        </div>
      </li>
    </ul>
  );
});

export { UserSettings };
