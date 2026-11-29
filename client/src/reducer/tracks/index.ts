import type { Reducer } from "src/types/actionTypes.ts";
import type { TracksState } from "src/types/stateTypes.ts";

import { combineReducers } from "src/reducer/combineReducers.ts";
import { reducerLibraries as libraries } from "src/reducer/tracks/libraries/index.ts";
import { reducerPlaying as playing } from "src/reducer/tracks/playing.ts";
import { reducerPlaylists as playlists } from "src/reducer/tracks/playlists/index.ts";

const tracks: Reducer<TracksState> = combineReducers<TracksState>({
  libraries,
  playlists,
  playing,
});

export { tracks };
