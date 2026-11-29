import { actionTypes } from "src/actionTypes/index.ts";
import type { WavesAction } from "src/types/actionTypes.ts";
import type { Modal } from "src/types/stateTypes.ts";

function modalSet(
  modal: Modal | null,
): Extract<WavesAction, { type: typeof actionTypes.MODAL_SET }> {
  return { type: actionTypes.MODAL_SET, modal };
}

export { modalSet };
