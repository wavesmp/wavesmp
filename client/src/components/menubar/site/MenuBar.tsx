import type { JSX } from "react";
import { memo } from "react";
import { Link } from "react-router";

import LogoSvg from "src/components/menubar/common/logo-wide.svg?react";
import { GithubCorner } from "src/components/menubar/site/GithubCorner.tsx";
import styles from "src/components/menubar/site/MenuBar.module.css";

const SITE_PATH = "/";

const MenuBar = memo(function MenuBar(): JSX.Element {
  return (
    <header>
      <Link to={SITE_PATH} className={styles.menubarSiteLogos}>
        <LogoSvg className={styles.menubarSiteLogo} />
        <span className={styles.menubarSiteLogoName}>WAVES</span>
      </Link>
      <GithubCorner />
    </header>
  );
});

export { MenuBar };
