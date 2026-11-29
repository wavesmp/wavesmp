import type { JSX, MouseEvent } from "react";
import { memo } from "react";

import { TOAST_ID_ATTR, toastTypes } from "src/constants/index.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Toast, ToastType } from "src/types/stateTypes.ts";

import styles from "src/components/toasts/index.module.css";
import { CSSTransitionGroup } from "src/components/transitions/index.tsx";

const ICONS: Record<ToastType, string> = {
  [toastTypes.Success]: "fa fa-lg fa-2x fa-check",
  [toastTypes.Error]: "fa fa-lg fa-2x fa-exclamation-triangle",
};

const BAR_CLASSES: Record<ToastType, string> = {
  [toastTypes.Success]: `${styles["toast-bar"]} ${styles["toast-bar-success"]}`,
  [toastTypes.Error]: `${styles["toast-bar"]} ${styles["toast-bar-error"]}`,
};

const ICON_CONTAINER_CLASSES: Record<ToastType, string> = {
  [toastTypes.Success]: `${styles["toast-icon-container"]} ${styles["toast-icon-container-success"]}`,
  [toastTypes.Error]: `${styles["toast-icon-container"]} ${styles["toast-icon-container-error"]}`,
};

interface ToastsProps {
  actions: BoundActions;
  toasts: Toast[];
}

const Toasts = memo(function Toasts(props: ToastsProps): JSX.Element {
  const onCloseClick = (ev: MouseEvent<HTMLElement>): void => {
    const { actions } = props;
    const toastId = parseInt(
      ev.currentTarget.getAttribute(TOAST_ID_ATTR) ?? "",
      10,
    );
    actions.toastRemove(toastId);
  };

  const { toasts } = props;
  return (
    <div className={styles["toasts-container"]}>
      <CSSTransitionGroup
        classNames="fade"
        transitionEnterTimeout={800}
        transitionLeaveTimeout={300}
      >
        {toasts.map((toast) => {
          const { type, msg } = toast;
          const iconClass = ICONS[type];
          return (
            <div key={toast.id} className={styles["toast-container"]}>
              <div className={BAR_CLASSES[type]} />
              <div className={styles["toast-content"]}>
                <div className={ICON_CONTAINER_CLASSES[type]}>
                  <i className={iconClass} />
                </div>
                <div className={styles["toast-text-container"]}>
                  <div>
                    <b>{type}</b>
                  </div>
                  <div>{msg}</div>
                </div>
                <div
                  className={styles["toast-close"]}
                  data-toast={toast.id}
                  onClick={onCloseClick}
                >
                  <i className="fa fa-lg fa-times" />
                </div>
              </div>
            </div>
          );
        })}
      </CSSTransitionGroup>
    </div>
  );
});

export { Toasts };
