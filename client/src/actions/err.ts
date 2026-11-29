import { actionTypes } from "src/actionTypes/index.ts";
import type { WavesAction } from "src/types/actionTypes.ts";

function err(
  err: unknown,
): Extract<WavesAction, { type: typeof actionTypes.ERR }> {
  return { type: actionTypes.ERR, err };
}

export { err };
