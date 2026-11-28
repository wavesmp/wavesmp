import type { Reducer } from "src/types/actionTypes";
import type { TracksState } from "src/types/stateTypes";

import { combineReducers } from "src/reducer/combineReducers";
import { reducerLibraries as libraries } from "src/reducer/tracks/libraries";
import { reducerPlaying as playing } from "src/reducer/tracks/playing";
import { reducerPlaylists as playlists } from "src/reducer/tracks/playlists";

const tracks: Reducer<TracksState> = combineReducers<TracksState>({
  libraries,
  playlists,
  playing,
});

export { tracks };
