import type { ComponentType, JSX, MouseEvent } from "react";
import { memo } from "react";

import { MENU_DATA_VALUE, menuTypes } from "src/constants/index.ts";
import type {
  MenuProps,
  Menu as MenuState,
  MenuType,
} from "src/types/stateTypes.ts";

import { Notifications } from "src/components/menu/notifications.tsx";
import { Track } from "src/components/menu/track/index.tsx";
import { PlaylistAdd } from "src/components/menu/track/playlistAdd.tsx";
import { UserSettings } from "src/components/menu/usersettings.tsx";

import styles from "src/components/menu/index.module.css";

const MENUS: Record<MenuType, ComponentType<MenuProps>> = {
  [menuTypes.TRACK]: Track,
  [menuTypes.PLAYLIST_ADD]: PlaylistAdd,
  [menuTypes.NOTIFICATIONS]: Notifications,
  [menuTypes.USER_SETTINGS]: UserSettings,
};

const EMPTY_MENU = <menu className={styles.menu} />;

interface MenuComponentProps {
  menu: MenuState[];
}

const Menu = memo(function Menu({ menu }: MenuComponentProps): JSX.Element {
  function onContextMenu(ev: MouseEvent): void {
    ev.preventDefault();
  }

  const lastMenu = menu.at(-1);
  if (!lastMenu) {
    return EMPTY_MENU;
  }

  const { type, props: menuProps, transform } = lastMenu;
  const Component = MENUS[type];
  const style = { transform };

  return (
    <menu
      className={`${styles.menu} ${styles["menu-active"]}`}
      data-toggle={MENU_DATA_VALUE}
      style={style}
      onContextMenu={onContextMenu}
    >
      <Component {...menuProps} />
    </menu>
  );
});

export { Menu };
