import type { JSX } from "react";
import { memo } from "react";

import styles from "src/components/site/userInput.module.css";

interface UserInputProps {
  placeholder?: string;
  iconClass?: string;
}

const UserInput = memo(function UserInput(props: UserInputProps): JSX.Element {
  let iconClass = `fa fa-lg fa-fw common-tablemenubar-input-icon ${styles.siteInputIcon} `;
  const { placeholder, iconClass: additionalIconClass } = props;
  if (additionalIconClass) {
    iconClass += additionalIconClass;
  }

  return (
    <div className={styles.siteInputBox}>
      <i className={iconClass} />
      <input
        type="text"
        className={styles.siteInput}
        placeholder={placeholder}
      />
    </div>
  );
});

export { UserInput };
