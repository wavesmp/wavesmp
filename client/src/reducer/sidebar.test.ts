import { assert, describe, it } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";

import { assertNewState, UNKNOWN_ACTION } from "src/testUtil/index.ts";

import { sidebar } from "src/reducer/sidebar.ts";

describe("#sidebar()", () => {
  let state: boolean;
  let action: unknown;

  it("initial state", () => {
    state = assertNewState(sidebar, undefined, UNKNOWN_ACTION);
    assert.strictEqual(state, false);
  });

  it("set sidebar mode", () => {
    action = { type: actionTypes.SIDEBAR_SET, sidebar: true };
    state = assertNewState(sidebar, state, action);

    assert.strictEqual(state, true);
  });
});
