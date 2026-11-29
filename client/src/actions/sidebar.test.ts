import { assert, describe, it } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";

import * as actions from "src/actions/sidebar.ts";

describe("#sidebar()", () => {
  it("#sidebarSet()", () => {
    const sidebar = true;
    assert.isDefined(actionTypes.SIDEBAR_SET);
    const expectedAction = { type: actionTypes.SIDEBAR_SET, sidebar };
    assert.deepEqual(actions.sidebarSet(sidebar), expectedAction);
  });
});
