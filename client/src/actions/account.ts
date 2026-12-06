import { actionTypes } from "src/actionTypes.ts";
import type { Auth, IdpKey } from "src/auth/auth.ts";
import type { Player } from "src/player/player.ts";
import type { WavesSocket } from "src/socket/wavesSocket.ts";
import type { Dispatch, Thunk, WavesAction } from "src/types/actionTypes.ts";
import type { AccountSettings } from "src/types/stateTypes.ts";

function accountSetFetchingUser(
  fetchingUser: boolean,
): Extract<
  WavesAction,
  { type: typeof actionTypes.ACCOUNT_SET_FETCHING_USER }
> {
  return { type: actionTypes.ACCOUNT_SET_FETCHING_USER, fetchingUser };
}

function accountSetSettings(settings: AccountSettings): Thunk<void> {
  const { theme } = settings;
  if (theme) {
    document.documentElement.className = `theme-${theme}`;
  }
  return (dispatch, _getState, { localState }) => {
    dispatch({ type: actionTypes.ACCOUNT_SET_SETTINGS, settings });
    const { columns, rowsPerPage } = settings;
    /* Settings must be JSON serializable */
    if (columns !== undefined) {
      void localState.setItem("columns", [...columns]);
    }
    if (rowsPerPage !== undefined) {
      void localState.setItem("rowsPerPage", rowsPerPage);
    }
    if (theme !== undefined) {
      void localState.setItem("theme", theme);
    }
  };
}

function signOut(): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, localState, ws }) => {
    const lastIdp = (await localState.getItem("lastIdp")) as IdpKey;
    await auth.signOut(lastIdp);
    await localState.setItem("lastIdp", "");
    dispatch({ type: actionTypes.ACCOUNT_LOGIN, user: null });
    ws.setOnConnect(null);
  };
}

function signIn(idp: IdpKey): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, player, ws, localState }) => {
    await auth.signIn(idp);
    await _tryAutoLogin(dispatch, idp, auth, player, ws);
    void localState.setItem("lastIdp", idp);
  };
}

function renderSignInButton(
  idp: IdpKey,
  element: HTMLElement,
  onSignIn: (token: string) => void,
): Thunk<void> {
  return (_dispatch, _getState, { auth }) => {
    auth.renderButton(idp, element, onSignIn);
  };
}

function retryLoginOnConnect(idp: IdpKey): Thunk<Promise<void>> {
  return async (dispatch, _getState, { ws }) => {
    ws.setOnConnect(() => {
      dispatch(tryAutoLogin(idp)).then(
        () => {
          console.log("Authenticated after reconnect");
        },
        (err: unknown) => {
          console.log("Failed to authenticate after reconnect");
          console.log(err);
        },
      );
    });
    return Promise.resolve();
  };
}

function tryAutoLogin(idp: IdpKey): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, player, ws }) => {
    await _tryAutoLogin(dispatch, idp, auth, player, ws);
  };
}

async function _tryAutoLogin(
  dispatch: Dispatch,
  idp: IdpKey,
  auth: Auth,
  player: Player,
  ws: WavesSocket,
): Promise<void> {
  const token = await auth.tryAutoLogin(idp);
  if (!token) {
    /* Not logged in */
    dispatch({ type: actionTypes.ACCOUNT_LOGIN, user: null });
    return;
  }
  let user;
  if (idp === "google") {
    user = await ws.sendAckedMessage(actionTypes.ACCOUNT_LOGIN, {
      idp: "google",
      token,
    });
  } else {
    const idp_id = generateUUID();
    console.log(`Using test user idp_id: ${idp_id}`);

    user = await ws.sendAckedMessage(actionTypes.ACCOUNT_LOGIN, {
      idp: "testing",
      idp_id,
      name: "ui_test_user",
      email: "ui-test@wavesmusicplayer.com",
    });
  }
  player.login(idp, user.idpId, token);
  dispatch({ type: actionTypes.ACCOUNT_LOGIN, user });
}

function generateUUID(): string {
  // Use native randomUUID if in a secure context (HTTPS / localhost)
  try {
    return crypto.randomUUID();
  } catch (err) {
    console.log(`Failed to generate native uuid: ${String(err)}`);
    console.log(err);

    // Fallback for non-secure contexts (HTTP) using crypto.getRandomValues
    console.log("Falling back to secondary uuid");
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    // Set version 4 (0100xxxx) and RFC 4122 variant (10xxxxxx) bits
    const byte6 = bytes[6];
    if (byte6 != null) {
      bytes[6] = (byte6 & 0x0f) | 0x40;
    }

    const byte8 = bytes[8];
    if (byte8 != null) {
      bytes[8] = (byte8 & 0x3f) | 0x80;
    }

    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );

    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
}

export {
  accountSetFetchingUser,
  accountSetSettings,
  renderSignInButton,
  retryLoginOnConnect,
  signIn,
  signOut,
  tryAutoLogin,
};
