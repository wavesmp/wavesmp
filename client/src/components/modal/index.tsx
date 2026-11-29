import type { ComponentType, JSX } from "react";
import { memo } from "react";

import { modalTypes } from "src/constants/index.ts";
import type {
  ModalProps,
  Modal as ModalState,
  ModalType,
} from "src/types/stateTypes.ts";

import { PlaylistClear } from "src/components/modal/playlistClear.tsx";
import { PlaylistCreate } from "src/components/modal/playlistCreate.tsx";
import { PlaylistSave } from "src/components/modal/playlistSave.tsx";
import { PlaylistSettings } from "src/components/modal/playlistSettings.tsx";
import { TracksDelete } from "src/components/modal/tracksDelete.tsx";
import { TracksUpload } from "src/components/modal/tracksUpload.tsx";

import styles from "src/components/modal/index.module.css";

const MODALS: Record<ModalType, ComponentType<ModalProps>> = {
  [modalTypes.PLAYLIST_CLEAR]: PlaylistClear,
  [modalTypes.PLAYLIST_CREATE]: PlaylistCreate,
  [modalTypes.PLAYLIST_SAVE]: PlaylistSave,
  [modalTypes.PLAYLIST_SETTINGS]: PlaylistSettings,
  [modalTypes.TRACKS_DELETE]: TracksDelete,
  [modalTypes.TRACKS_UPLOAD]: TracksUpload,
};

interface ModalComponentProps {
  modal: ModalState | null;
}

const Modal = memo(function Modal({
  modal,
}: ModalComponentProps): JSX.Element | null {
  if (!modal) {
    return null;
  }
  const { type, props: modalProps } = modal;
  const Component = MODALS[type];
  return (
    <>
      <div className={`fixed-full-page ${styles["modal-backdrop"]}`} />
      <Component {...modalProps} />
    </>
  );
});

export { Modal };
