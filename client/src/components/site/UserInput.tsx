import type { ChangeEvent, JSX } from "react";
import { memo } from "react";

import styles from "src/components/site/UserInput.module.css";

interface UserInputProps {
  name: string;
  value: string;
  /* Called with the new value. Pass a stable function (e.g. a state setter) */
  onChange: (value: string) => void;
  type?: "text" | "email" | "password";
  placeholder?: string;
  iconClass?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
}

const UserInput = memo(function UserInput(props: UserInputProps): JSX.Element {
  const {
    name,
    value,
    onChange,
    type = "text",
    placeholder,
    iconClass: additionalIconClass,
    autoComplete,
    required,
    minLength,
  } = props;
  let iconClass = `fa fa-lg fa-fw ${styles.siteInputIcon} `;
  if (additionalIconClass) {
    iconClass += additionalIconClass;
  }

  function onInputChange(ev: ChangeEvent<HTMLInputElement>): void {
    onChange(ev.target.value);
  }

  return (
    <div className={styles.siteInputBox}>
      <i className={iconClass} aria-hidden="true" />
      <input
        type={type}
        name={name}
        value={value}
        onChange={onInputChange}
        className={styles.siteInput}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete={autoComplete}
        required={required}
        minLength={minLength}
      />
    </div>
  );
});

export { UserInput };
