import type { JSX } from "react";
import { memo } from "react";

import {
  useAccount,
  useActions,
  useErr,
  useToasts,
} from "src/providers/hooks.ts";

import { Boundary } from "src/components/boundary/Boundary.tsx";
import { MenuBar } from "src/components/menubar/site/MenuBar.tsx";
import { Preview } from "src/components/site/Preview.tsx";
import { SignIn } from "src/components/site/SignIn.tsx";
import { Toasts } from "src/components/toasts/Toasts.tsx";

const Site = memo(function Site(): JSX.Element {
  const actions = useActions();
  const err = useErr();
  const { theme } = useAccount();
  const toasts = useToasts();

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
