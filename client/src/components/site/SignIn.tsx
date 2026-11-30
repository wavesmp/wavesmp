import type { JSX } from "react";
import { memo, useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router";

import type { BoundActions } from "src/providers/dispatcher.ts";

import { getFrom } from "src/components/routes/routeState.ts";
import { PasswordSignIn } from "src/components/site/PasswordSignIn.tsx";
import { getErrMessage } from "src/components/site/signInErr.ts";
import styles from "src/components/site/Site.module.css";

const GOOGLE_IDP = "google";
const PASSWORD_IDP = "cognito";

interface SignInProps {
  actions: BoundActions;
}

const SignIn = memo(function SignIn({ actions }: SignInProps): JSX.Element {
  const location = useLocation();
  const navigate = useNavigate();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const passwordEnabled = actions.isIdpEnabled(PASSWORD_IDP);

  /* After any sign in, stay signed in across reconnects and go back
   * to the page that required it */
  const onSignedIn = useCallback(
    async (idp: string): Promise<void> => {
      void actions.retryLoginOnConnect(idp);
      await navigate(getFrom(location));
    },
    [actions, navigate, location],
  );

  async function googleSignIn(): Promise<void> {
    try {
      await actions.signIn(GOOGLE_IDP);
      await onSignedIn(GOOGLE_IDP);
    } catch (err) {
      actions.toastErr(getErrMessage(err));
      console.log("Error signing in");
      console.log(err);
    }
  }

  /* The sign in button is rendered once, so give it a stable callback
   * that calls the latest googleSignIn (with the latest props) */
  const googleSignInRef = useRef(googleSignIn);
  useEffect(() => {
    googleSignInRef.current = googleSignIn;
  });
  useEffect(() => {
    const button = googleButtonRef.current;
    if (!button) {
      return;
    }
    actions.renderSignInButton(GOOGLE_IDP, button, () => {
      void googleSignInRef.current();
    });
  }, [actions]);

  return (
    <div className={styles.siteMainLeft}>
      <h1>
        <strong>Waves Music Player</strong>
      </h1>
      <h2>Your Music</h2>
      <h2>On Any Device</h2>
      <h2>On Any Platform</h2>
      <div className={styles.siteLoginSeparator} />
      <h3>Start playing now</h3>
      <div className={styles.siteGoogleButton} ref={googleButtonRef} />
      {passwordEnabled && (
        <>
          <p className={styles.siteIdpSeparator}>
            <strong>OR</strong>
          </p>
          <PasswordSignIn
            actions={actions}
            idp={PASSWORD_IDP}
            onSignedIn={onSignedIn}
          />
        </>
      )}
    </div>
  );
});

export { SignIn };
