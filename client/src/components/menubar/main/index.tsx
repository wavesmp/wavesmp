import type { JSX, MouseEvent } from "react";
import { memo, useEffect, useState } from "react";
import { Link } from "react-router";

import { menuTypes, routes } from "src/constants/index.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Selection } from "src/types/playlistTypes.ts";
import type { Layout, Playing } from "src/types/stateTypes.ts";

import LogoSvg from "src/components/menubar/common/logo-wide.svg?react";
import styles from "src/components/menubar/main/index.module.css";
import { TrackPlayer } from "src/components/menubar/main/trackplayer/index.tsx";
import { TrackSlider } from "src/components/menubar/main/trackslider.tsx";
import { CSSTransitionGroup } from "src/components/transitions/index.tsx";

interface MenuBarProps {
  actions: BoundActions;
  playing: Playing;
  layout: Layout;
  menubar: boolean;
  filteredSelection: Selection;
  index: number | null;
  playlistName: string | null;
}

const MenuBar = memo(function MenuBar({
  actions,
  playing,
  layout,
  menubar,
  filteredSelection,
  index,
  playlistName,
}: MenuBarProps): JSX.Element {
  const isSliderVisible = playing.track != null;
  const isPlayerVisible = isSliderVisible || menubar;

  /* Whether the player was visible as of the last committed update. Lags
   * isPlayerVisible by one tick, so the transition can be disabled for the
   * first render after the player becomes visible (see below) */
  const [prevPlayerVisible, setPrevPlayerVisible] = useState(false);
  useEffect(() => {
    if (prevPlayerVisible === isPlayerVisible) {
      return undefined;
    }
    const timeout = setTimeout(() => {
      setPrevPlayerVisible(isPlayerVisible);
    }, 0);
    return (): void => {
      clearTimeout(timeout);
    };
  }, [isPlayerVisible, prevPlayerVisible]);

  function onNotificationsClick(ev: MouseEvent<HTMLElement>): void {
    actions.menuSetElem({ ev, type: menuTypes.NOTIFICATIONS });
  }

  function onUserSettingsClick(ev: MouseEvent<HTMLElement>): void {
    actions.menuSetElem({
      ev,
      type: menuTypes.USER_SETTINGS,
    });
  }

  let trackSlider = null;
  let trackPlayer = null;
  const logoClassNames = [styles["menubar-main-logo"]];
  const logoNameClassNames = [styles["menubar-main-logo-name"]];
  if (isPlayerVisible) {
    /* Usually, transitions are enabled when the player is visible.
     * However, disable the transition when player is becoming visible
     * and the user is on a small screen. Adding a new transition
     * for this case would conflict with the current one, so handle
     * it programmatically (no pure-CSS solution available AFAIK). */
    if (prevPlayerVisible || layout !== 0) {
      logoClassNames.push(styles["menubar-transition"]);
      logoNameClassNames.push(styles["menubar-transition"]);
    }

    logoClassNames.push(styles["menubar-player-visible"]);
    logoNameClassNames.push(styles["menubar-player-visible"]);
    trackPlayer = (
      <TrackPlayer
        key={0}
        actions={actions}
        menubar={menubar}
        index={index}
        filteredSelection={filteredSelection}
        playlistName={playlistName}
        playing={playing}
      />
    );
  }

  if (playing.track) {
    trackSlider = (
      <TrackSlider key={0} actions={actions} track={playing.track} />
    );
  }

  return (
    <header className={styles["menubar-main-header"]}>
      <Link to={routes.defaultRoute}>
        <LogoSvg className={logoClassNames.join(" ")} />
        <span className={logoNameClassNames.join(" ")}>WAVES</span>
      </Link>
      <CSSTransitionGroup
        classNames="fade"
        transitionEnterTimeout={800}
        transitionLeaveTimeout={300}
      >
        {trackPlayer}
      </CSSTransitionGroup>
      <i
        className={`fa fa-lg fa-globe ${styles["menu-bar-icon"]}`}
        onClick={onNotificationsClick}
      />
      <i
        className={`fa fa-lg fa-user ${styles["menu-bar-icon"]}`}
        onClick={onUserSettingsClick}
      />
      <CSSTransitionGroup
        component="div"
        classNames="fade"
        transitionEnterTimeout={800}
        transitionLeaveTimeout={300}
      >
        {trackSlider}
      </CSSTransitionGroup>
    </header>
  );
});

export { MenuBar };
