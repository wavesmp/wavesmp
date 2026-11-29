import { actionTypes } from "src/actionTypes/index.ts";
import type { ReducerAction } from "src/types/actionTypes.ts";
import type { Account } from "src/types/stateTypes.ts";

const initialState: Account = {
  columns: null,
  rowsPerPage: null,
  user: null,
  /* Application starts by fetching user */
  fetchingUser: true,
  theme: "light",
};

function account(
  state: Account = initialState,
  action: ReducerAction,
): Account {
  switch (action.type) {
    case actionTypes.ACCOUNT_LOGIN: {
      const { user } = action;
      return { ...state, user, fetchingUser: false };
    }
    case actionTypes.ACCOUNT_SET_SETTINGS: {
      const { settings } = action;
      return { ...state, ...settings };
    }
    case actionTypes.ACCOUNT_SET_FETCHING_USER: {
      const { fetchingUser } = action;
      return { ...state, fetchingUser };
    }
    default:
      return state;
  }
}

export { account };
