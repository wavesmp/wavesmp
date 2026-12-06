import type { JSX } from "react";
import { memo, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";

import {
  useAccount,
  useActions,
  useErr,
  useToasts,
} from "src/providers/hooks.ts";

import { Boundary } from "src/components/boundary/Boundary.tsx";
import { MenuBar } from "src/components/menubar/site/MenuBar.tsx";
import { getFrom } from "src/components/routes/routeState.ts";
import { Preview } from "src/components/site/Preview.tsx";
import { SignIn } from "src/components/site/SignIn.tsx";
import { Toasts } from "src/components/toasts/Toasts.tsx";
import { getErrMessage } from "src/utils.ts";

const Site = memo(function Site(): JSX.Element {
  const actions = useActions();
  const err = useErr();
  const { theme } = useAccount();
  const toasts = useToasts();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  /* Guards against re-running the test sign in when effect deps change,
   * or when StrictMode runs effects twice in development */
  const testSignInStarted = useRef(false);

  useEffect(() => {
    const isTestMode = searchParams.has("test");
    if (!isTestMode || testSignInStarted.current) {
      return;
    }
    testSignInStarted.current = true;
    async function signIn(): Promise<void> {
      try {
        const idp = "testing";
        await actions.signIn(idp);
        void actions.retryLoginOnConnect(idp);
        await navigate(getFrom(location));
      } catch (err) {
        actions.toastErr(getErrMessage(err));
        console.log("Error signing in");
        console.log(err);
      }
    }
    void signIn();
  }, [actions, navigate, searchParams, location]);

  return (
    <Boundary err={err}>
      <>
        <MenuBar />
        <SignIn actions={actions} />
        <Preview theme={theme} />
        <Toasts actions={actions} toasts={toasts} />
      </>
    </Boundary>
  );
});

export { Site };
