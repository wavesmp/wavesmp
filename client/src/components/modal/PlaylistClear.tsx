import type { JSX } from "react";
import { memo } from "react";

import { NOW_PLAYING_NAME } from "src/constants.ts";
import { useActions } from "src/providers/hooks.ts";

import { ModalBase } from "src/components/modal/ModalBase.tsx";

const TITLE = "Clear Playlist";
const DELETE_TITLE = "Clear";
const MESSAGE = "This will clear the Now Playing playlist. Are you sure?";

const PlaylistClear = memo(function PlaylistClear(): JSX.Element {
  const actions = useActions();

  const onDelete = async (): Promise<boolean> => {
    try {
      await actions.playlistDelete(NOW_PLAYING_NAME);
    } catch (err) {
      actions.toastErr(String(err));
      return false;
    }
    return true;
  };

  return (
    <ModalBase
      actions={actions}
      title={TITLE}
      deleteTitle={DELETE_TITLE}
      onDelete={onDelete}
    >
      <div>
        <span>{MESSAGE}</span>
      </div>
    </ModalBase>
  );
});

export { PlaylistClear };
