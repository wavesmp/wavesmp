import type { JSX } from "react";
import { memo } from "react";

import { CSSTransitionGroup } from "src/components/transitions/index.tsx";
import {
  SIDEBAR_ENTER_TIMEOUT,
  SIDEBAR_LEAVE_TIMEOUT,
} from "src/constants/index.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Playlists } from "src/types/playlistTypes.ts";
import type { Playing } from "src/types/stateTypes.ts";

import "src/components/sidebar/index.css";

import { MainBar } from "src/components/sidebar/main.tsx";
import { PlaylistBar } from "src/components/sidebar/playlist.tsx";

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
        transitionName="mainbartransition"
        transitionEnterTimeout={SIDEBAR_ENTER_TIMEOUT}
        transitionLeaveTimeout={SIDEBAR_LEAVE_TIMEOUT}
      >
        {mainBar}
      </CSSTransitionGroup>
      <CSSTransitionGroup
        transitionName="playlistbartransition"
        transitionEnterTimeout={SIDEBAR_ENTER_TIMEOUT}
        transitionLeaveTimeout={SIDEBAR_LEAVE_TIMEOUT}
      >
        {playlistBar}
      </CSSTransitionGroup>
    </span>
  );
});

export { SideBar };
