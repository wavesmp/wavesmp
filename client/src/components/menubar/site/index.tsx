import type { JSX } from "react";
import { memo } from "react";
import { Link } from "react-router";

import LogoSvg from "src/components/menubar/common/logo-wide.svg?react";
import { GithubCorner } from "src/components/menubar/site/githubCorner.tsx";
import styles from "src/components/menubar/site/index.module.css";

const SITE_PATH = "/";

const MenuBar = memo(function MenuBar(): JSX.Element {
  return (
    <header>
      <Link to={SITE_PATH} className={styles["menubar-site-logos"]}>
        <LogoSvg className={styles["menubar-site-logo"]} />
        <span className={styles["menubar-site-logo-name"]}>WAVES</span>
      </Link>
      <GithubCorner />
    </header>
  );
});

export { MenuBar };
