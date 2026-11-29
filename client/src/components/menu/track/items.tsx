import type { JSX } from "react";
import { memo } from "react";

import styles from "src/components/menu/track/index.module.css";

interface ItemProps {
  onClick: () => void;
}

function LibraryDelete({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-trash-o ${styles["menu-track-delete"]}`} />
      &nbsp;&nbsp;Delete
    </li>
  );
}

function PlaylistRemove({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-times ${styles["menu-track-remove"]}`} />
      &nbsp;&nbsp;Remove
    </li>
  );
}

function Download({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-download ${styles["menu-track-download"]}`} />
      &nbsp;&nbsp;Download
    </li>
  );
}

function PlaylistAdd({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-plus-circle ${styles["menu-track-add"]}`} />
      &nbsp;&nbsp;Add to Playlist...
    </li>
  );
}

function Back({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i
        className={`fa fa-lg fa-chevron-circle-left ${styles["menu-track-back"]}`}
      />
      &nbsp;&nbsp;Back
    </li>
  );
}

function NowPlayingAdd({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-plus ${styles["menu-track-add"]}`} />
      &nbsp;&nbsp;Add to Now Playing
    </li>
  );
}

function Play({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-play ${styles["menu-track-play"]}`} />
      &nbsp;&nbsp;Play
    </li>
  );
}

function Pause({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-pause ${styles["menu-track-pause"]}`} />
      &nbsp;&nbsp;Pause
    </li>
  );
}

function PlayResume({ onClick }: ItemProps): JSX.Element {
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className={`fa fa-lg fa-play-circle ${styles["menu-track-play"]}`} />
      &nbsp;&nbsp;Resume
    </li>
  );
}

interface PlaylistAddItemProps {
  name: string;
  onPlaylistAdd: (name: string) => void;
}

const PlaylistAddItem = memo(function PlaylistAddItem(
  props: PlaylistAddItemProps,
): JSX.Element {
  const onClick = (): void => {
    const { name, onPlaylistAdd } = props;
    onPlaylistAdd(name);
  };

  const { name } = props;
  return (
    <li
      className={`btn btn-default ${styles["menu-track-item"]}`}
      onClick={onClick}
    >
      <i className="fa fa-lg fa-list" />
      &nbsp;&nbsp;{name}
    </li>
  );
});

export {
  Back,
  Download,
  LibraryDelete,
  NowPlayingAdd,
  Pause,
  Play,
  PlaylistAdd,
  PlaylistAddItem,
  PlaylistRemove,
  PlayResume,
};
