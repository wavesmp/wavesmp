import { assert, describe, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import { menuTypes } from "src/constants/index.ts";
import type { Menu } from "src/types/stateTypes.ts";

import * as actions from "src/actions/menu.ts";

describe("#menu()", () => {
  it("#menuReset()", () => {
    assert.isDefined(actionTypes.MENU_RESET);
    const expectedAction = { type: actionTypes.MENU_RESET };
    assert.deepEqual(actions.menuReset(), expectedAction);
  });

  it("#menuSet() to the right", () => {
    vi.stubGlobal("window", { pageXOffset: 0, innerWidth: 300 });

    const menu = {
      type: menuTypes.TRACK,
      ev: {
        pageX: 0,
        pageY: 0,
      },
      props: {
        playlistName: "playlist1",
      },
    };

    assert.isDefined(actionTypes.MENU_SET);
    const expectedMenu = {
      ...menu,
      transform: "translate(0px, 0px)",
    };

    const expectedAction = { type: actionTypes.MENU_SET, menu: expectedMenu };
    assert.deepEqual(actions.menuSet(menu), expectedAction);
  });

  it("#menuSet() to the left", () => {
    vi.stubGlobal("window", { pageXOffset: 0, innerWidth: 300 });

    const menu = {
      type: menuTypes.TRACK,
      ev: {
        pageX: 200,
        pageY: 0,
      },
      props: {
        playlistName: "playlist1",
      },
    };

    assert.isDefined(actionTypes.MENU_SET);
    const expectedMenu = {
      ...menu,
      transform: "translate(calc(200px - 100%), 0px)",
    };

    const expectedAction = { type: actionTypes.MENU_SET, menu: expectedMenu };
    assert.deepEqual(actions.menuSet(menu), expectedAction);
  });

  it("#menuNext()", () => {
    assert.isDefined(actionTypes.MENU_NEXT);
    const menu: Menu = { type: menuTypes.NOTIFICATIONS };
    const expectedAction = { type: actionTypes.MENU_NEXT, menu };
    assert.deepEqual(actions.menuNext(menu), expectedAction);
  });

  it("#menuBack()", () => {
    assert.isDefined(actionTypes.MENU_BACK);
    const expectedAction = { type: actionTypes.MENU_BACK };
    assert.deepEqual(actions.menuBack(), expectedAction);
  });
});
