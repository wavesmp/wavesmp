import type { JSX, Ref } from "react";
import { memo } from "react";

import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Selection } from "src/types/playlistTypes.ts";
import type { Playing } from "src/types/stateTypes.ts";

import { Options } from "src/components/menubar/main/trackplayer/options.tsx";
import { Player } from "src/components/menubar/main/trackplayer/player.tsx";

import "src/components/menubar/main/trackplayer/index.css";

interface TrackPlayerProps {
  ref?: Ref<HTMLDivElement>;
  menubar: boolean;
  filteredSelection: Selection;
  playlistName: string | null;
  index: number | null;
  actions: BoundActions;
  playing: Playing;
}

const TrackPlayer = memo(function TrackPlayer({
  ref,
  ...props
}: TrackPlayerProps): JSX.Element {
  const { menubar, filteredSelection, playlistName, index, actions, playing } =
    props;
  if (menubar) {
    return (
      <Options
        ref={ref}
        actions={actions}
        filteredSelection={filteredSelection}
        playlistName={playlistName}
        index={index}
      />
    );
  }
  return <Player ref={ref} actions={actions} playing={playing} />;
});

export { TrackPlayer };
