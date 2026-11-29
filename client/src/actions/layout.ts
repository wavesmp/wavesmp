import { actionTypes } from "src/actionTypes/index.ts";
import type { WavesAction } from "src/types/actionTypes.ts";
import type { Layout } from "src/types/stateTypes.ts";

function layoutSet(
  layout: Layout,
): Extract<WavesAction, { type: typeof actionTypes.LAYOUT_SET }> {
  return { type: actionTypes.LAYOUT_SET, layout };
}

export { layoutSet };
