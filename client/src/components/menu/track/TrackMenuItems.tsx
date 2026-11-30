import type { JSX } from "react";
import { memo } from "react";

import styles from "src/components/menu/track/Track.module.css";

interface ItemProps {
  onClick: () => void;
}

function LibraryDelete({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-trash-o ${styles.menuTrackDelete}`} />
      &nbsp;&nbsp;Delete
    </li>
  );
}

function PlaylistRemove({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-times ${styles.menuTrackRemove}`} />
      &nbsp;&nbsp;Remove
    </li>
  );
}

function Download({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-download ${styles.menuTrackDownload}`} />
      &nbsp;&nbsp;Download
    </li>
  );
}

function PlaylistAdd({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-plus-circle ${styles.menuTrackAdd}`} />
      &nbsp;&nbsp;Add to Playlist...
    </li>
  );
}

function Back({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i
        className={`fa fa-lg fa-chevron-circle-left ${styles.menuTrackBack}`}
      />
      &nbsp;&nbsp;Back
    </li>
  );
}

function NowPlayingAdd({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-plus ${styles.menuTrackAdd}`} />
      &nbsp;&nbsp;Add to Now Playing
    </li>
  );
}

function Play({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-play ${styles.menuTrackPlay}`} />
      &nbsp;&nbsp;Play
    </li>
  );
}

function Pause({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-pause ${styles.menuTrackPause}`} />
      &nbsp;&nbsp;Pause
    </li>
  );
}

function PlayResume({ onClick }: ItemProps): JSX.Element {
  return (
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
      <i className={`fa fa-lg fa-play-circle ${styles.menuTrackPlay}`} />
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
    <li className={`btn btn-default ${styles.menuTrackItem}`} onClick={onClick}>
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
