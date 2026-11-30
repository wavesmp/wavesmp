import { actionTypes } from "src/actionTypes.ts";
import type { Auth } from "src/auth/auth.ts";
import type { SignUpResult } from "src/auth/cognito.ts";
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
    const lastIdp = await localState.getItem("lastIdp");
    await auth.signOut(lastIdp);
    await localState.setItem("lastIdp", "");
    dispatch({ type: actionTypes.ACCOUNT_LOGIN, user: null });
    ws.setOnConnect(null);
  };
}

function signIn(idp: string): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, player, ws, localState }) => {
    await auth.signIn(idp);
    await _tryAutoLogin(dispatch, idp, auth, player, ws);
    void localState.setItem("lastIdp", idp);
  };
}

function signInWithPassword(
  idp: string,
  email: string,
  password: string,
): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, player, ws, localState }) => {
    await auth.signInWithPassword(idp, email, password);
    await _tryAutoLogin(dispatch, idp, auth, player, ws);
    void localState.setItem("lastIdp", idp);
  };
}

/* Whether the identity provider is configured */
function isIdpEnabled(idp: string): Thunk<boolean> {
  return (_dispatch, _getState, { auth }) => auth.hasIdp(idp);
}

function signUp(
  idp: string,
  email: string,
  password: string,
  name: string,
): Thunk<Promise<SignUpResult>> {
  return async (_dispatch, _getState, { auth }) =>
    auth.signUp(idp, email, password, name);
}

function confirmSignUp(
  idp: string,
  email: string,
  code: string,
): Thunk<Promise<void>> {
  return async (_dispatch, _getState, { auth }) =>
    auth.confirmSignUp(idp, email, code);
}

function resendSignUpCode(idp: string, email: string): Thunk<Promise<void>> {
  return async (_dispatch, _getState, { auth }) =>
    auth.resendSignUpCode(idp, email);
}

function forgotPassword(idp: string, email: string): Thunk<Promise<void>> {
  return async (_dispatch, _getState, { auth }) =>
    auth.forgotPassword(idp, email);
}

function confirmForgotPassword(
  idp: string,
  email: string,
  code: string,
  password: string,
): Thunk<Promise<void>> {
  return async (_dispatch, _getState, { auth }) =>
    auth.confirmForgotPassword(idp, email, code, password);
}

function renderSignInButton(
  idp: string,
  element: HTMLElement,
  onSignIn: (token: string) => void,
): Thunk<void> {
  return (_dispatch, _getState, { auth }) => {
    auth.renderButton(idp, element, onSignIn);
  };
}

function retryLoginOnConnect(idp: string): Thunk<Promise<void>> {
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

function tryAutoLogin(idp: string): Thunk<Promise<void>> {
  return async (dispatch, _getState, { auth, player, ws }) => {
    await _tryAutoLogin(dispatch, idp, auth, player, ws);
  };
}

async function _tryAutoLogin(
  dispatch: Dispatch,
  idp: string,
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
  const user = await ws.sendAckedMessage(actionTypes.ACCOUNT_LOGIN, {
    token,
    idp,
  });
  player.login(idp, user.idpId, token);
  dispatch({ type: actionTypes.ACCOUNT_LOGIN, user });
}

export {
  accountSetFetchingUser,
  accountSetSettings,
  confirmForgotPassword,
  confirmSignUp,
  forgotPassword,
  isIdpEnabled,
  renderSignInButton,
  resendSignUpCode,
  retryLoginOnConnect,
  signIn,
  signInWithPassword,
  signOut,
  signUp,
  tryAutoLogin,
};
