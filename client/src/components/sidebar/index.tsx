import type { JSX } from "react";
import { memo } from "react";
import type { CSSTransitionClassNames } from "react-transition-group/CSSTransition";

import { CSSTransitionGroup } from "src/components/transitions/index.tsx";
import {
  SIDEBAR_ENTER_TIMEOUT,
  SIDEBAR_LEAVE_TIMEOUT,
} from "src/constants/index.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Playlists } from "src/types/playlistTypes.ts";
import type { Playing } from "src/types/stateTypes.ts";

import styles from "src/components/sidebar/index.module.css";
import { MainBar } from "src/components/sidebar/main.tsx";
import { PlaylistBar } from "src/components/sidebar/playlist.tsx";

const mainBarTransition: CSSTransitionClassNames = {
  enter: styles["mainbartransition-enter"],
  enterActive: styles["mainbartransition-enter-active"],
  exit: styles["mainbartransition-exit"],
  exitActive: styles["mainbartransition-exit-active"],
};

const playlistBarTransition: CSSTransitionClassNames = {
  enter: styles["playlistbartransition-enter"],
  enterActive: styles["playlistbartransition-enter-active"],
  exit: styles["playlistbartransition-exit"],
  exitActive: styles["playlistbartransition-exit-active"],
};

interface SideBarProps {
  actions: BoundActions;
  playing: Playing;
  playlists: Playlists;
  sidebar: boolean;
  pathname: string;
}

const SideBar = memo(function SideBar(props: SideBarProps): JSX.Element {
  const { actions, playing, playlists, sidebar, pathname } = props;
  const isSliderVisible = playing.track != null;
  let playlistBar = null;
  let mainBar = null;
  if (sidebar) {
    playlistBar = (
      <PlaylistBar
        key={0}
        isSliderVisible={isSliderVisible}
        actions={actions}
        playlists={playlists}
      />
    );
  } else {
    mainBar = (
      <MainBar
        key={0}
        actions={actions}
        isSliderVisible={isSliderVisible}
        playlists={playlists}
        pathname={pathname}
      />
    );
  }
  return (
    <span>
      <CSSTransitionGroup
        classNames={mainBarTransition}
        transitionEnterTimeout={SIDEBAR_ENTER_TIMEOUT}
        transitionLeaveTimeout={SIDEBAR_LEAVE_TIMEOUT}
      >
        {mainBar}
      </CSSTransitionGroup>
      <CSSTransitionGroup
        classNames={playlistBarTransition}
        transitionEnterTimeout={SIDEBAR_ENTER_TIMEOUT}
        transitionLeaveTimeout={SIDEBAR_LEAVE_TIMEOUT}
      >
        {playlistBar}
      </CSSTransitionGroup>
    </span>
  );
});

export { SideBar };
