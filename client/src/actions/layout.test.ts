import { assert, describe, it } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";

import * as actions from "src/actions/layout.ts";

describe("#layout()", () => {
  it("#layout()", () => {
    assert.isDefined(actionTypes.LAYOUT_SET);
    const layout = 2;
    const expectedAction = { type: actionTypes.LAYOUT_SET, layout };
    assert.deepEqual(actions.layoutSet(layout), expectedAction);
  });
});
