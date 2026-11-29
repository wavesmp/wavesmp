import { actionTypes } from "src/actionTypes/index.ts";
import { NOW_PLAYING_NAME } from "src/constants/index.ts";
import type { Thunk } from "src/types/actionTypes.ts";
import { shouldAddToDefaultPlaylist } from "src/utils/index.ts";

import { getLibNameForPlaylistName } from "src/actions/tracks/util.ts";

function trackToggle(
  id: string,
  playlistName: string,
  index: number,
): Thunk<void> {
  return (dispatch, getState, { player, ws }) => {
    const { libraries, playing } = getState().tracks;
    const libName = getLibNameForPlaylistName(playlistName);
    const track = libraries[libName]?.[id];
    if (!track) {
      throw new Error(`Unknown track ${id} in library ${libName}`);
    }
    const { playlist: oldPlaylistName } = playing;
    void player.trackToggle(track);
    dispatch({
      type: actionTypes.TRACK_TOGGLE,
      playlistName,
      index,
      track,
      oldPlaylistName,
    });
    /* By default, playing a track adds it to the default playlist.
     * Unless, it it part of certain playlists */
    if (shouldAddToDefaultPlaylist(playlistName)) {
      ws.sendBestEffortMessage(actionTypes.PLAYLIST_ADD, {
        playlistName: NOW_PLAYING_NAME,
        trackIds: [id],
      });
    }
  };
}

export { trackToggle };
