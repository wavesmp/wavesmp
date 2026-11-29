import { assert, describe, it } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import { TEST_MODAL1 as testModal } from "src/testUtil/testData.ts";

import * as actions from "src/actions/modal.ts";

describe("#modal()", () => {
  it("#modalSet()", () => {
    assert.isDefined(actionTypes.MODAL_SET);
    const expectedAction = { type: actionTypes.MODAL_SET, modal: testModal };
    assert.deepEqual(actions.modalSet(testModal), expectedAction);
  });
});
