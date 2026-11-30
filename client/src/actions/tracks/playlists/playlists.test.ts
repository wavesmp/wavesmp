import { assert, describe, expect, it, vi } from "vitest";

import { actionTypes } from "src/actionTypes.ts";
import { LIBRARY_NAME } from "src/constants.ts";
import { getOrCreatePlaylistSelectors } from "src/selectors/selectors.ts";
import { WavesSocket } from "src/socket/wavesSocket.ts";
import {
  TEST_TRACK1 as baseTrack1,
  TEST_TRACK2 as baseTrack2,
  TEST_PLAYLIST_NAME1 as testPlaylistName1,
  TEST_PLAYLIST_NAME2 as testPlaylistName2,
} from "src/testUtil/testData.ts";
import { callThunk, newTrackId } from "src/testUtil/testUtil.ts";

const track1 = { ...baseTrack1, id: newTrackId() };
const track2 = { ...baseTrack2, id: newTrackId() };
const libName = "testLibName";
const lib = {
  [track1.id]: track1,
  [track2.id]: track2,
};
const libraries = { [libName]: lib, [LIBRARY_NAME]: lib };

import * as actions from "src/actions/tracks/playlists/playlists.ts";

describe("#playlists()", () => {
  it("#playlistsUpdate()", () => {
    const update = [{ name: "testPlaylist", tracks: ["testTrackId"] }];
    const action = { type: actionTypes.PLAYLISTS_UPDATE, update };
    assert.isDefined(actionTypes.PLAYLISTS_UPDATE);
    assert.deepEqual(actions.playlistsUpdate(update), action);
  });

  it("#playlistCopy()", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);

    const thunk = actions.playlistCopy(testPlaylistName1, testPlaylistName2);

    assert.isDefined(actionTypes.PLAYLIST_COPY);
    const action = {
      type: actionTypes.PLAYLIST_COPY,
      src: testPlaylistName1,
      dest: testPlaylistName2,
    };

    const dispatchMock = vi.fn();

    const data = { src: testPlaylistName1, dest: testPlaylistName2 };
    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockResolvedValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, { ws });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.PLAYLIST_COPY,
      data,
    );
  });

  it("#playlistDelete()", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);

    const thunk = actions.playlistDelete(testPlaylistName1);

    assert.isDefined(actionTypes.PLAYLIST_DELETE);
    const action = {
      type: actionTypes.PLAYLIST_DELETE,
      playlistName: testPlaylistName1,
    };

    const dispatchMock = vi.fn();

    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockResolvedValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, { ws });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.PLAYLIST_DELETE,
      { playlistName: testPlaylistName1 },
    );
  });

  it("#playlistMove()", async () => {
    const ws = new WavesSocket(() => ({}) as WebSocket);

    const thunk = actions.playlistMove(testPlaylistName1, testPlaylistName2);

    assert.isDefined(actionTypes.PLAYLIST_MOVE);
    const action = {
      type: actionTypes.PLAYLIST_MOVE,
      src: testPlaylistName1,
      dest: testPlaylistName2,
    };

    const dispatchMock = vi.fn();

    const sendAckedSpy = vi
      .spyOn(ws, "sendAckedMessage")
      .mockResolvedValue(undefined);

    await callThunk(thunk, dispatchMock, undefined, { ws });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(sendAckedSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.PLAYLIST_MOVE,
      { src: testPlaylistName1, dest: testPlaylistName2 },
    );
  });

  it("#playlistAdd()", () => {
    const source = testPlaylistName1;
    const dest = testPlaylistName2;
    const addTracks = [track1.id, track2.id];
    const sourceSelection = new Map();
    sourceSelection.set(0, track1.id);
    sourceSelection.set(1, track2.id);
    sourceSelection.set(25, "trackId25");
    const destSelection = new Map();
    destSelection.set(8, "trackId8");
    const playlists = {
      [source]: {
        selection: sourceSelection,
        tracks: [track1.id, track2.id],
      },
      [dest]: {
        selection: destSelection,
      },
    };
    const tracks = { playlists, libraries };
    const account = { rowsPerPage: 25 };

    /* Selectors are normally created when the playlist is first viewed */
    getOrCreatePlaylistSelectors(source, URLSearchParams, LIBRARY_NAME);

    const ws = new WavesSocket(() => ({}) as WebSocket);

    const thunk = actions.playlistAdd(source, dest);

    assert.isDefined(actionTypes.PLAYLIST_ADD);
    const action = {
      type: actionTypes.PLAYLIST_ADD,
      playlistName: dest,
      addTracks,
    };

    const dispatchMock = vi.fn();

    const sendBestEffortSpy = vi
      .spyOn(ws, "sendBestEffortMessage")
      .mockReturnValue(undefined);

    callThunk(thunk, dispatchMock, () => ({ tracks, account }), { ws });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(sendBestEffortSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.PLAYLIST_ADD,
      { playlistName: dest, trackIds: addTracks },
    );
  });

  it("#playlistCreate()", () => {
    const dispatchMock = vi.fn();
    const ws = new WavesSocket(() => ({}) as WebSocket);
    const sendBestEffortSpy = vi
      .spyOn(ws, "sendBestEffortMessage")
      .mockReturnValue(undefined);

    const playlistName = testPlaylistName1;
    const addTracks: string[] = [];

    const thunk = actions.playlistCreate(playlistName);

    assert.isDefined(actionTypes.PLAYLIST_ADD);
    const action = {
      type: actionTypes.PLAYLIST_ADD,
      playlistName,
      addTracks,
    };

    callThunk(thunk, dispatchMock, undefined, { ws });

    expect(dispatchMock).toHaveBeenCalledExactlyOnceWith(action);
    expect(sendBestEffortSpy).toHaveBeenCalledExactlyOnceWith(
      actionTypes.PLAYLIST_ADD,
      { playlistName, trackIds: addTracks },
    );
  });
});
