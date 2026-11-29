import { assert, describe, expect, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes/index.ts";
import { Player } from "src/player/index.ts";
import { callThunk } from "src/testUtil/index.ts";

import * as actions from "src/actions/tracks/playing.ts";

describe("#playing()", () => {
  it("#pause()", () => {
    const player = new Player({});
    const pauseSpy = vi.spyOn(player, "pause").mockReturnValue(undefined);

    const dispatchMock = vi.fn();
    assert.isDefined(actionTypes.PLAYING_PAUSE);

    const thunk = actions.pause();
    callThunk(thunk, dispatchMock, undefined, { player });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith({
      type: actionTypes.PLAYING_PAUSE,
    });
    expect(pauseSpy).toHaveBeenCalledExactlyOnceWith();
  });

  it("#play()", async () => {
    const player = new Player({});
    const playSpy = vi.spyOn(player, "play").mockResolvedValue();

    const dispatchMock = vi.fn();
    assert.isDefined(actionTypes.PLAYING_PLAY);

    const thunk = actions.play();
    await callThunk(thunk, dispatchMock, undefined, { player });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith({
      type: actionTypes.PLAYING_PLAY,
    });
    expect(playSpy).toHaveBeenCalledExactlyOnceWith();
  });

  it("#seek()", () => {
    const newTime = 3;
    const player = new Player({});
    const seekSpy = vi.spyOn(player, "seek").mockResolvedValue();

    const thunk = actions.seek(newTime);
    callThunk(thunk, undefined, undefined, { player });

    expect(seekSpy).toHaveBeenCalledExactlyOnceWith(newTime);
  });

  it("#repeatToggle()", () => {
    assert.isDefined(actionTypes.PLAYING_REPEAT_TOGGLE);
    const action = { type: actionTypes.PLAYING_REPEAT_TOGGLE };
    assert.deepEqual(actions.repeatToggle(), action);
  });

  it("#shuffleToggle()", () => {
    assert.isDefined(actionTypes.PLAYING_SHUFFLE_TOGGLE);
    const action = { type: actionTypes.PLAYING_SHUFFLE_TOGGLE };
    assert.deepEqual(actions.shuffleToggle(), action);
  });
});
