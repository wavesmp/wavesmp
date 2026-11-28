import type { JSX } from "react";
import { memo } from "react";

import { useAccount, useActions, useErr, useToasts } from "src/providers/hooks";

import "src/components/site/index.css";

import { Boundary } from "src/components/boundary";
import { MenuBar } from "src/components/menubar/site";
import { Preview } from "src/components/site/preview";
import { SignIn } from "src/components/site/signin";
import { Toasts } from "src/components/toasts";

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
