import { assert, describe, it } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import type { Layout } from "src/types/stateTypes.ts";

import { assertNewState, UNKNOWN_ACTION } from "src/testUtil/index.ts";

import { layout } from "src/reducer/layout.ts";

describe("#layout()", () => {
  let state: Layout;
  let action: unknown;

  it("initial state", () => {
    state = assertNewState(layout, undefined, UNKNOWN_ACTION);
    assert.strictEqual(state, 0);
  });

  it("set to 1", () => {
    assert.isDefined(actionTypes.LAYOUT_SET);
    action = { type: actionTypes.LAYOUT_SET, layout: 1 };
    state = assertNewState(layout, state, action);
    assert.strictEqual(state, 1);
  });
});
