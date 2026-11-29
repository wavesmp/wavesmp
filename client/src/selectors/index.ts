import { LIBRARY_NAME, NOW_PLAYING_NAME } from "src/constants/index.ts";
import type { SelectorState } from "src/types/stateTypes.ts";

import { getPlaylistSearch } from "src/selectors/base.ts";
import type {
  PlaylistProps,
  PlaylistSelectors,
} from "src/selectors/playlist.ts";
import {
  getOrCreatePlaylistSelectors,
  getPlaylistSelectors,
} from "src/selectors/playlist.ts";
import {
  getFilteredSelection,
  removeSelection,
} from "src/selectors/selection.ts";

function getLibraryPlaylistSearch(state: SelectorState): string {
  return getPlaylistSearch(state, LIBRARY_NAME);
}

function getDefaultPlaylistSearch(state: SelectorState): string {
  return getPlaylistSearch(state, NOW_PLAYING_NAME);
}

export {
  getDefaultPlaylistSearch,
  getFilteredSelection,
  getLibraryPlaylistSearch,
  getOrCreatePlaylistSelectors,
  getPlaylistSearch,
  getPlaylistSelectors,
  removeSelection,
};
export type { PlaylistProps, PlaylistSelectors };
