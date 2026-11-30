import type { JSX } from "react";
import { memo } from "react";

import { isInternalPlaylist } from "src/playlistName.ts";
import { useActions, usePlaylists } from "src/providers/hooks.ts";
import type { MenuProps } from "src/types/stateTypes.ts";

import styles from "src/components/menu/track/Track.module.css";
import {
  Back,
  PlaylistAddItem,
} from "src/components/menu/track/TrackMenuItems.tsx";

const PlaylistAdd = memo(function PlaylistAdd({
  currentPlaylist,
}: MenuProps): JSX.Element {
  const actions = useActions();
  const playlists = usePlaylists();

  const onBackClick = (): void => {
    actions.menuBack();
  };

  const onPlaylistAdd = (playlist: string): void => {
    if (currentPlaylist === undefined) {
      throw new Error("No playlist to add tracks from");
    }
    actions.playlistAdd(currentPlaylist, playlist);
    actions.menuReset();
  };

  function getPlaylistAddItems(): JSX.Element[] {
    const items = [];

    for (const playlist in playlists) {
      if (!isInternalPlaylist(playlist)) {
        items.push(
          <PlaylistAddItem
            key={playlist}
            name={playlist}
            onPlaylistAdd={onPlaylistAdd}
          />,
        );
      }
    }

    return items;
  }

  return (
    <div className={styles.menuTrack}>
      <Back onClick={onBackClick} />
      {getPlaylistAddItems()}
    </div>
  );
});

export { PlaylistAdd };
