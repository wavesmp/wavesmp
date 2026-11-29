import type { JSX } from "react";
import { memo } from "react";

import styles from "src/components/site/userInput.module.css";

interface UserInputProps {
  placeholder?: string;
  iconClass?: string;
}

const UserInput = memo(function UserInput(props: UserInputProps): JSX.Element {
  let iconClass = `fa fa-lg fa-fw common-tablemenubar-input-icon ${styles["site-input-icon"]} `;
  const { placeholder, iconClass: additionalIconClass } = props;
  if (additionalIconClass) {
    iconClass += additionalIconClass;
  }

  return (
    <div className={styles["site-input-box"]}>
      <i className={iconClass} />
      <input
        type="text"
        className={styles["site-input"]}
        placeholder={placeholder}
      />
    </div>
  );
});

export { UserInput };
