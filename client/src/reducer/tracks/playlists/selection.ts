import { actionTypes } from "src/actionTypes/index.ts";
import type { WavesAction } from "src/types/actionTypes.ts";
import type { Playlist } from "src/types/playlistTypes.ts";

type SelectionAction = Extract<
  WavesAction,
  {
    type:
      | typeof actionTypes.SELECTION_ADD
      | typeof actionTypes.SELECTION_CLEAR_AND_ADD
      | typeof actionTypes.SELECTION_RANGE
      | typeof actionTypes.SELECTION_REMOVE;
  }
>;

function reducerSelection(
  playlist: Playlist,
  action: SelectionAction,
): Playlist {
  switch (action.type) {
    case actionTypes.SELECTION_CLEAR_AND_ADD: {
      const { index, trackId, displayItems } = action;
      const selection = new Map(playlist.selection);
      for (const item of displayItems) {
        selection.delete(item.index);
      }
      selection.set(index, trackId);
      return { ...playlist, selection };
    }

    case actionTypes.SELECTION_ADD: {
      const { index, trackId } = action;
      const selection = new Map(playlist.selection);
      selection.set(index, trackId);
      return { ...playlist, selection };
    }

    case actionTypes.SELECTION_RANGE: {
      const selection = new Map(playlist.selection);
      const { startIndex, endIndex, displayItems } = action;
      let startSelection = false;

      for (const item of displayItems) {
        if (startSelection) {
          selection.set(item.index, item.id);
          if (item.index === endIndex || item.index === startIndex) {
            break;
          }
        } else if (item.index === startIndex || item.index === endIndex) {
          startSelection = true;
          selection.set(item.index, item.id);

          if (item.index === startIndex && item.index === endIndex) {
            break;
          }
        }
      }
      return { ...playlist, selection };
    }

    case actionTypes.SELECTION_REMOVE: {
      const { index } = action;
      const selection = new Map(playlist.selection);
      selection.delete(index);
      return { ...playlist, selection };
    }
    default:
      action satisfies never;
      throw new Error("Unexpected selection action");
  }
}

export { reducerSelection };
export type { SelectionAction };
