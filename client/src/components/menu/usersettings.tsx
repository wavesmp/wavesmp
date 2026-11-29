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
    <ul className={styles.menuBar}>
      <li className={styles.menuBarHeader}>
        {userName}
        <i className={`fa fa-user ${styles.menuBarItemIcon}`} />
      </li>
      <li className={styles.menuBarDivider} />
      <li>
        <Link
          className={styles.menuBarItem}
          to={routes.settings}
          onClick={onSettingsClick}
        >
          Account Settings
          <i className={`fa fa-cog ${styles.menuBarItemIcon}`} />
        </Link>
      </li>
      <li>
        <div className={styles.menuBarItem} onClick={signOut}>
          Sign Out
          <i className={`fa fa-sign-out ${styles.menuBarItemIcon}`} />
        </div>
      </li>
    </ul>
  );
});

export { UserSettings };
