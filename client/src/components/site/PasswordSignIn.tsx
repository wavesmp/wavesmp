import type { JSX, SubmitEvent } from "react";
import { memo, useState } from "react";

import { isErrNamed } from "src/auth/cognito.ts";
import type { BoundActions } from "src/providers/dispatcher.ts";

import styles from "src/components/site/PasswordSignIn.module.css";
import { getErrMessage } from "src/components/site/signInErr.ts";
import { UserInput } from "src/components/site/UserInput.tsx";

/* Cognito's default password policy requires at least 8 characters */
const MIN_PASSWORD_LENGTH = 8;

/* signIn: email and password
 * signUp: name, email and password
 * confirm: the code emailed after sign up
 * forgot: request a password reset code
 * reset: the reset code and a new password */
type Mode = "signIn" | "signUp" | "confirm" | "forgot" | "reset";

const SUBMIT_LABELS: Record<Mode, string> = {
  signIn: "Sign In",
  signUp: "Create Account",
  confirm: "Verify Email",
  forgot: "Send Reset Code",
  reset: "Reset Password",
};

interface PasswordSignInProps {
  actions: BoundActions;
  idp: string;
  /* Called after the user is signed in */
  onSignedIn: (idp: string) => Promise<void>;
}

const PasswordSignIn = memo(function PasswordSignIn({
  actions,
  idp,
  onSignedIn,
}: PasswordSignInProps): JSX.Element {
  const [mode, setMode] = useState<Mode>("signIn");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  function switchMode(nextMode: Mode): void {
    setCode("");
    if (nextMode === "reset" || mode === "reset") {
      setPassword("");
    }
    setMode(nextMode);
  }

  async function signInWith(signInPassword: string): Promise<void> {
    await actions.signInWithPassword(idp, email, signInPassword);
    await onSignedIn(idp);
  }

  async function submit(): Promise<void> {
    switch (mode) {
      case "signIn":
        try {
          await signInWith(password);
        } catch (err) {
          if (!isErrNamed(err, "UserNotConfirmedException")) {
            throw err;
          }
          switchMode("confirm");
          actions.toastErr("Verify your email with the code we sent you");
        }
        return;
      case "signUp": {
        const { confirmed } = await actions.signUp(idp, email, password, name);
        if (confirmed) {
          await signInWith(password);
          return;
        }
        switchMode("confirm");
        actions.toastSuccess("Check your email for a verification code");
        return;
      }
      case "confirm":
        await actions.confirmSignUp(idp, email, code);
        if (password) {
          await signInWith(password);
          return;
        }
        switchMode("signIn");
        actions.toastSuccess("Email verified. Sign in to continue");
        return;
      case "forgot":
        await actions.forgotPassword(idp, email);
        switchMode("reset");
        actions.toastSuccess("Check your email for a reset code");
        return;
      case "reset":
        await actions.confirmForgotPassword(idp, email, code, password);
        await signInWith(password);
        return;
    }
  }

  function onSubmit(ev: SubmitEvent<HTMLFormElement>): void {
    ev.preventDefault();
    if (busy) {
      return;
    }
    setBusy(true);
    submit()
      .catch((err: unknown) => {
        actions.toastErr(getErrMessage(err));
        console.log("Error with email sign in");
        console.log(err);
      })
      .finally(() => {
        setBusy(false);
      });
  }

  function onResendCode(): void {
    actions.resendSignUpCode(idp, email).then(
      () => {
        actions.toastSuccess("Sent a new verification code");
      },
      (err: unknown) => {
        actions.toastErr(getErrMessage(err));
      },
    );
  }

  const showPassword =
    mode === "signIn" || mode === "signUp" || mode === "reset";
  const isNewPassword = mode === "signUp" || mode === "reset";
  const showCode = mode === "confirm" || mode === "reset";

  return (
    <form className={styles.passwordForm} onSubmit={onSubmit}>
      {mode === "signUp" && (
        <UserInput
          name="name"
          value={name}
          onChange={setName}
          placeholder="Name"
          iconClass="fa-user"
          autoComplete="name"
        />
      )}
      <UserInput
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        placeholder="Email Address"
        iconClass="fa-envelope"
        autoComplete="email"
        required
      />
      {showCode && (
        <UserInput
          name="code"
          value={code}
          onChange={setCode}
          placeholder={mode === "reset" ? "Reset Code" : "Verification Code"}
          iconClass="fa-hashtag"
          autoComplete="one-time-code"
          required
        />
      )}
      {showPassword && (
        <UserInput
          name="password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder={mode === "reset" ? "New Password" : "Password"}
          iconClass="fa-key"
          autoComplete={isNewPassword ? "new-password" : "current-password"}
          minLength={isNewPassword ? MIN_PASSWORD_LENGTH : undefined}
          required
        />
      )}
      <button
        type="submit"
        className={`btn btn-primary ${styles.passwordSubmit}`}
        disabled={busy}
      >
        {SUBMIT_LABELS[mode]}
      </button>
      <div className={styles.passwordLinks}>
        {mode === "signIn" ? (
          <>
            <button
              type="button"
              className={styles.passwordLink}
              onClick={() => {
                switchMode("signUp");
              }}
            >
              Create an account
            </button>
            <button
              type="button"
              className={styles.passwordLink}
              onClick={() => {
                switchMode("forgot");
              }}
            >
              Forgot password?
            </button>
          </>
        ) : (
          <button
            type="button"
            className={styles.passwordLink}
            onClick={() => {
              switchMode("signIn");
            }}
          >
            Back to sign in
          </button>
        )}
        {mode === "confirm" && (
          <button
            type="button"
            className={styles.passwordLink}
            onClick={onResendCode}
            disabled={!email}
          >
            Resend code
          </button>
        )}
      </div>
    </form>
  );
});

export { PasswordSignIn };
