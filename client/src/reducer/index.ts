import type { Reducer } from "src/types/actionTypes";
import type { State } from "src/types/stateTypes";

import { account } from "src/reducer/account";
import { combineReducers } from "src/reducer/combineReducers";
import { err } from "src/reducer/err";
import { layout } from "src/reducer/layout";
import { menu } from "src/reducer/menu";
import { menubar } from "src/reducer/menubar";
import { modal } from "src/reducer/modal";
import { sidebar } from "src/reducer/sidebar";
import { toasts } from "src/reducer/toasts";
import { tracks } from "src/reducer/tracks";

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
