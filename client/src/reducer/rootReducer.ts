import type { Reducer } from "src/types/actionTypes.ts";
import type { State } from "src/types/stateTypes.ts";

import { account } from "src/reducer/account.ts";
import { combineReducers } from "src/reducer/combineReducers.ts";
import { err } from "src/reducer/err.ts";
import { layout } from "src/reducer/layout.ts";
import { menu } from "src/reducer/menu.ts";
import { menubar } from "src/reducer/menubar.ts";
import { modal } from "src/reducer/modal.ts";
import { sidebar } from "src/reducer/sidebar.ts";
import { toasts } from "src/reducer/toasts.ts";
import { tracks } from "src/reducer/tracks/tracks.ts";

const rootReducer: Reducer<State> = combineReducers<State>({
  account,
  err,
  layout,
  menu,
  menubar,
  modal,
  sidebar,
  toasts,
  tracks,
});

export { rootReducer };
