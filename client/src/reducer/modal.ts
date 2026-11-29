import { actionTypes } from "src/actionTypes/index.ts";
import type { ReducerAction } from "src/types/actionTypes.ts";
import type { Modal } from "src/types/stateTypes.ts";

const initialState: Modal | null = null;

function modal(
  state: Modal | null = initialState,
  action: ReducerAction,
): Modal | null {
  switch (action.type) {
    case actionTypes.MODAL_SET: {
      return action.modal;
    }
    default:
      return state;
  }
}

export { modal };
