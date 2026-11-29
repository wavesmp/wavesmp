import { assert, describe, expect, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import { callThunk } from "src/testUtil/index.ts";
import { TEST_TOAST1 as toast1 } from "src/testUtil/testData.ts";

import * as actions from "src/actions/toasts.ts";

describe("#toasts()", () => {
  it("toastAdd", async () => {
    const timeout = 10;
    const toast = { ...toast1, timeout };
    const thunk = actions.toastAdd(toast);

    const firstAction = { type: actionTypes.TOAST_ADD, toast };
    const secondAction = { type: actionTypes.TOAST_REMOVE, id: toast.id };

    const dispatchMock = vi.fn();

    callThunk(thunk, dispatchMock);

    await sleep(timeout + 1);

    expect(dispatchMock).toHaveBeenCalledTimes(2);
    expect(dispatchMock).toHaveBeenNthCalledWith(1, firstAction);
    expect(dispatchMock).toHaveBeenNthCalledWith(2, secondAction);
  });

  it("#toastRemove()", () => {
    const testId = 1;
    assert.isDefined(actionTypes.TOAST_REMOVE);
    const expectedAction = { type: actionTypes.TOAST_REMOVE, id: testId };
    assert.deepEqual(actions.toastRemove(testId), expectedAction);
  });
});

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
