import type { JSX, MouseEvent } from "react";
import { memo } from "react";

import { TOAST_ID_ATTR, toastTypes } from "src/constants.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";
import type { Toast, ToastType } from "src/types/stateTypes.ts";

import styles from "src/components/toasts/Toasts.module.css";
import { CSSTransitionGroup } from "src/components/transitions/CSSTransitionGroup.tsx";

const ICONS: Record<ToastType, string> = {
  [toastTypes.Success]: "fa fa-lg fa-2x fa-check",
  [toastTypes.Error]: "fa fa-lg fa-2x fa-exclamation-triangle",
};

const BAR_CLASSES: Record<ToastType, string> = {
  [toastTypes.Success]: `${styles.toastBar} ${styles.toastBarSuccess}`,
  [toastTypes.Error]: `${styles.toastBar} ${styles.toastBarError}`,
};

const ICON_CONTAINER_CLASSES: Record<ToastType, string> = {
  [toastTypes.Success]: `${styles.toastIconContainer} ${styles.toastIconContainerSuccess}`,
  [toastTypes.Error]: `${styles.toastIconContainer} ${styles.toastIconContainerError}`,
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
    <div className={styles.toastsContainer}>
      <CSSTransitionGroup
        classNames="fade"
        transitionEnterTimeout={800}
        transitionLeaveTimeout={300}
      >
        {toasts.map((toast) => {
          const { type, msg } = toast;
          const iconClass = ICONS[type];
          return (
            <div key={toast.id} className={styles.toastContainer}>
              <div className={BAR_CLASSES[type]} />
              <div className={styles.toastContent}>
                <div className={ICON_CONTAINER_CLASSES[type]}>
                  <i className={iconClass} />
                </div>
                <div className={styles.toastTextContainer}>
                  <div>
                    <b>{type}</b>
                  </div>
                  <div>{msg}</div>
                </div>
                <div
                  className={styles.toastClose}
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
