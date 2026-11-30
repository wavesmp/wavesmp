import { LocalStorage } from "node-localstorage";
import { assert, describe, expect, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes.ts";
import { Auth } from "src/auth/auth.ts";
import { LocalState } from "src/localState/localState.ts";
import { Player } from "src/player/player.ts";
import { WavesSocket } from "src/socket/wavesSocket.ts";
import {
  TEST_IDP as testIdp,
  TEST_TOKEN as testToken,
  TEST_USER1 as testUser,
} from "src/testUtil/testData.ts";
import { callThunk, deleteLocation } from "src/testUtil/testUtil.ts";

import * as actions from "src/actions/account.ts";

const LOCAL_STORAGE_PATH = "./wavesmp-account-localstorage-cache";

describe("#account()", () => {
  it("#accountSetFetchingUser()", () => {
    const fetchingUser = false;
    assert.isDefined(actionTypes.ACCOUNT_SET_FETCHING_USER);
    const expectedAction = {
      type: actionTypes.ACCOUNT_SET_FETCHING_USER,
      fetchingUser,
    };
    assert.deepEqual(
      actions.accountSetFetchingUser(fetchingUser),
      expectedAction,
    );
  });

  it("#accountSetSettings()", () => {
    const mockDoc = { documentElement: {} as { className?: string } };
    vi.stubGlobal("document", mockDoc);

    const localStorage = new LocalStorage(LOCAL_STORAGE_PATH);
    const localState = new LocalState(localStorage);

    const columns = new Set(["title", "artist", "genre"]);
    const rowsPerPage = 25;
    const theme = "testTheme";
    const thunk = actions.accountSetSettings({ columns, rowsPerPage, theme });

    const action = {
      type: actionTypes.ACCOUNT_SET_SETTINGS,
      settings: { columns, rowsPerPage, theme },
    };

    const dispatchMock = vi.fn();

    const setItemSpy = vi.spyOn(localState, "setItem").mockResolvedValue();

    callThunk(thunk, dispatchMock, undefined, { localState });

    expect(setItemSpy).toHaveBeenCalledTimes(3);
    expect(setItemSpy).toHaveBeenNthCalledWith(1, "columns", [...columns]);
    expect(setItemSpy).toHaveBeenNthCalledWith(2, "rowsPerPage", rowsPerPage);
    expect(setItemSpy).toHaveBeenNthCalledWith(3, "theme", theme);

    assert.strictEqual(mockDoc.documentElement.className, "theme-testTheme");

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    deleteLocation(localStorage);
  });

  it("#signOut()", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);
    const auth = new Auth({});
    const localStorage = new LocalStorage(LOCAL_STORAGE_PATH);
    const localState = new LocalState(localStorage);

    const thunk = actions.signOut();

    const action = { type: actionTypes.ACCOUNT_LOGIN, user: null };

    const dispatchMock = vi.fn();

    const signOutSpy = vi.spyOn(auth, "signOut").mockResolvedValue();

    const getItemSpy = vi
      .spyOn(localState, "getItem")
      .mockResolvedValue(testIdp);
    const setItemSpy = vi.spyOn(localState, "setItem").mockResolvedValue();

    const setOnConnectSpy = vi
      .spyOn(ws, "setOnConnect")
      .mockReturnValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, { auth, ws, localState });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(signOutSpy).toHaveBeenCalledExactlyOnceWith(testIdp);
    expect(getItemSpy).toHaveBeenCalledExactlyOnceWith("lastIdp");
    expect(setItemSpy).toHaveBeenCalledExactlyOnceWith("lastIdp", "");
    expect(setOnConnectSpy).toHaveBeenCalledExactlyOnceWith(null);
    deleteLocation(localStorage);
  });

  it("sign in auth not verified", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);
    const auth = new Auth({});

    const thunk = actions.signIn(testIdp);

    const signInSpy = vi.spyOn(auth, "signIn").mockResolvedValue("");
    const tryAutoLoginSpy = vi
      .spyOn(auth, "tryAutoLogin")
      .mockResolvedValue(testToken);

    const loginErr = new Error("Waves internal server error");
    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockRejectedValue(loginErr);

    try {
      await callThunk(thunk, undefined, undefined, { auth, ws });
      assert.fail("Expected sign in to throw");
    } catch (err) {
      assert.strictEqual(err, loginErr);
    }

    expect(signInSpy).toHaveBeenCalledExactlyOnceWith(testIdp);
    expect(tryAutoLoginSpy).toHaveBeenCalledExactlyOnceWith(testIdp);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.ACCOUNT_LOGIN,
      { token: testToken, idp: testIdp },
    );
  });

  it("sign in successful", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);
    const auth = new Auth({});
    const localStorage = new LocalStorage(LOCAL_STORAGE_PATH);
    const localState = new LocalState(localStorage);
    const player = new Player({});

    const thunk = actions.signIn(testIdp);

    const action = { type: actionTypes.ACCOUNT_LOGIN, user: testUser };

    const dispatchMock = vi.fn();

    const signInSpy = vi.spyOn(auth, "signIn").mockResolvedValue("");
    const tryAutoLoginSpy = vi
      .spyOn(auth, "tryAutoLogin")
      .mockResolvedValue(testToken);

    const setItemSpy = vi.spyOn(localState, "setItem").mockResolvedValue();

    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockResolvedValue(testUser);

    const loginSpy = vi.spyOn(player, "login").mockReturnValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, {
      auth,
      player,
      localState,
      ws,
    });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(signInSpy).toHaveBeenCalledExactlyOnceWith(testIdp);
    expect(tryAutoLoginSpy).toHaveBeenCalledExactlyOnceWith(testIdp);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.ACCOUNT_LOGIN,
      { token: testToken, idp: testIdp },
    );
    expect(loginSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      testUser.idpId,
      testToken,
    );
    expect(setItemSpy).toHaveBeenCalledExactlyOnceWith("lastIdp", testIdp);

    deleteLocation(localStorage);
  });

  it("sign in with password successful", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);
    const auth = new Auth({});
    const localStorage = new LocalStorage(LOCAL_STORAGE_PATH);
    const localState = new LocalState(localStorage);
    const player = new Player({});
    const email = "test@wavesmusicplayer.com";
    const password = "testPassword";

    const thunk = actions.signInWithPassword(testIdp, email, password);

    const dispatchMock = vi.fn();

    const signInSpy = vi
      .spyOn(auth, "signInWithPassword")
      .mockResolvedValue(testToken);
    vi.spyOn(auth, "tryAutoLogin").mockResolvedValue(testToken);
    const setItemSpy = vi.spyOn(localState, "setItem").mockResolvedValue();
    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockResolvedValue(testUser);
    const loginSpy = vi.spyOn(player, "login").mockReturnValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, {
      auth,
      player,
      localState,
      ws,
    });

    expect(signInSpy).toHaveBeenCalledExactlyOnceWith(testIdp, email, password);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.ACCOUNT_LOGIN,
      { token: testToken, idp: testIdp },
    );
    expect(loginSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      testUser.idpId,
      testToken,
    );
    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith({
      type: actionTypes.ACCOUNT_LOGIN,
      user: testUser,
    });
    expect(setItemSpy).toHaveBeenCalledExactlyOnceWith("lastIdp", testIdp);

    deleteLocation(localStorage);
  });

  it("sign in with password failure is not remembered", async () => {
    const auth = new Auth({});
    const localStorage = new LocalStorage(LOCAL_STORAGE_PATH);
    const localState = new LocalState(localStorage);
    const signInErr = new Error("Incorrect username or password.");

    vi.spyOn(auth, "signInWithPassword").mockRejectedValue(signInErr);
    const setItemSpy = vi.spyOn(localState, "setItem").mockResolvedValue();

    await expect(
      callThunk(
        actions.signInWithPassword(testIdp, "email", "password"),
        undefined,
        undefined,
        { auth, localState },
      ),
    ).rejects.toBe(signInErr);
    expect(setItemSpy).not.toHaveBeenCalled();

    deleteLocation(localStorage);
  });

  it("password account thunks call auth", async () => {
    const auth = new Auth({});
    const email = "test@wavesmusicplayer.com";
    const extra = { auth };

    vi.spyOn(auth, "hasIdp").mockReturnValue(true);
    const signUpSpy = vi
      .spyOn(auth, "signUp")
      .mockResolvedValue({ confirmed: false });
    const confirmSpy = vi.spyOn(auth, "confirmSignUp").mockResolvedValue();
    const resendSpy = vi.spyOn(auth, "resendSignUpCode").mockResolvedValue();
    const forgotSpy = vi.spyOn(auth, "forgotPassword").mockResolvedValue();
    const resetSpy = vi
      .spyOn(auth, "confirmForgotPassword")
      .mockResolvedValue();

    assert.isTrue(
      callThunk(actions.isIdpEnabled(testIdp), undefined, undefined, extra),
    );
    assert.deepEqual(
      await callThunk(
        actions.signUp(testIdp, email, "password", "name"),
        undefined,
        undefined,
        extra,
      ),
      { confirmed: false },
    );
    await callThunk(
      actions.confirmSignUp(testIdp, email, "123456"),
      undefined,
      undefined,
      extra,
    );
    await callThunk(
      actions.resendSignUpCode(testIdp, email),
      undefined,
      undefined,
      extra,
    );
    await callThunk(
      actions.forgotPassword(testIdp, email),
      undefined,
      undefined,
      extra,
    );
    await callThunk(
      actions.confirmForgotPassword(testIdp, email, "654321", "newPassword"),
      undefined,
      undefined,
      extra,
    );

    expect(signUpSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      email,
      "password",
      "name",
    );
    expect(confirmSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      email,
      "123456",
    );
    expect(resendSpy).toHaveBeenCalledExactlyOnceWith(testIdp, email);
    expect(forgotSpy).toHaveBeenCalledExactlyOnceWith(testIdp, email);
    expect(resetSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      email,
      "654321",
      "newPassword",
    );
  });

  it("#renderSignInButton()", () => {
    const auth = new Auth({});
    const element = {} as HTMLElement;
    const onSignIn = (): void => undefined;

    const renderButtonSpy = vi
      .spyOn(auth, "renderButton")
      .mockReturnValue(undefined);

    callThunk(
      actions.renderSignInButton(testIdp, element, onSignIn),
      undefined,
      undefined,
      { auth },
    );

    expect(renderButtonSpy).toHaveBeenCalledExactlyOnceWith(
      testIdp,
      element,
      onSignIn,
    );
  });
});
