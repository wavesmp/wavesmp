import { actionTypes } from "src/actionTypes/index.ts";
import type { WavesAction } from "src/types/actionTypes.ts";

function sidebarSet(
  sidebar: boolean,
): Extract<WavesAction, { type: typeof actionTypes.SIDEBAR_SET }> {
  return { type: actionTypes.SIDEBAR_SET, sidebar };
}

export { sidebarSet };
