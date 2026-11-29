import { assert, describe, expect, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import { LIBRARY_NAME, toastTypes } from "src/constants/index.ts";
import { Player } from "src/player/index.ts";
import { callThunk, newTrackId } from "src/testUtil/index.ts";
import {
  TEST_TRACK1 as baseTrack1,
  TEST_TRACK2 as baseTrack2,
} from "src/testUtil/testData.ts";
import type { Thunk } from "src/types/actionTypes.ts";
import type { Toast } from "src/types/stateTypes.ts";

import * as actions from "src/actions/tracks/sideEffects.ts";

const track1 = { ...baseTrack1, id: newTrackId() };
const track2 = { ...baseTrack2, id: newTrackId() };
const library = {
  [track1.id]: track1,
  [track2.id]: track2,
};
const libraries = {
  [LIBRARY_NAME]: library,
};

describe("#sideEffects()", () => {
  it("#download()", async () => {
    const player = new Player({});

    const dispatchMock = vi.fn();

    const thunk = actions.download(track1.id);

    const downloadSpy = vi.spyOn(player, "download").mockResolvedValue();

    const tracks = { libraries };
    await callThunk(thunk, dispatchMock, () => ({ tracks }), { player });

    const firstCallArgs = dispatchMock.mock.calls[0];
    assert.isDefined(firstCallArgs);
    assert.lengthOf(firstCallArgs, 1);
    const firstCallArg = firstCallArgs[0] as Thunk<void>;
    callThunk(firstCallArg, dispatchMock);

    expect(dispatchMock).toHaveBeenCalledTimes(2);
    const secondCallArgs = dispatchMock.mock.calls[1];
    assert.isDefined(secondCallArgs);
    assert.lengthOf(secondCallArgs, 1);
    const secondCallArg = secondCallArgs[0] as { type: string; toast: Toast };
    assert.lengthOf(Object.keys(secondCallArg), 2);
    assert.strictEqual(secondCallArg.type, actionTypes.TOAST_ADD);
    const secondCallToast = secondCallArg.toast;
    assert.lengthOf(Object.keys(secondCallToast), 3);
    assert.strictEqual(secondCallToast.type, toastTypes.Success);
    assert.strictEqual(secondCallToast.msg, "Download started");
    assert.isNumber(secondCallToast.id);

    expect(downloadSpy).toHaveBeenCalledExactlyOnceWith(track1);
  });
});
