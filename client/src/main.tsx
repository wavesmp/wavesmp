import { createRoot } from "react-dom/client";
import { BrowserRouter, Route, Routes } from "react-router";

import { Auth } from "src/auth/auth.ts";
import { LocalState } from "src/localState/localState.ts";
import { Player } from "src/player/player.ts";
import { Provider } from "src/providers/Provider.tsx";
import { RouterListener } from "src/providers/RouterListener.tsx";
import { WavesSocket } from "src/socket/wavesSocket.ts";
import type { ExtraArgument } from "src/types/actionTypes.ts";

import "src/styles/styles.ts";

import { MainApp } from "src/components/main/MainApp.tsx";
import { PrivateRoute, PublicRoute } from "src/components/routes/Routes.tsx";
import { Site } from "src/components/site/Site.tsx";

import { config } from "src/config/config.ts";

const { googleAuthOpts, cognitoAuthOpts, s3Opts, server, defaultTrackSource } =
  config;

const ws = new WavesSocket(() => new WebSocket(server));
const auth = new Auth(
  { google: googleAuthOpts, cognito: cognitoAuthOpts },
  localStorage,
);
const player = new Player({ s3: s3Opts, file: undefined, defaultTrackSource });
const localState = new LocalState(localStorage);

/* Side effect objects, passed to actions */
const extraArgument: ExtraArgument = { localState, player, ws, auth };

const app = document.getElementById("app");
if (!app) {
  throw new Error("Missing #app element");
}

createRoot(app).render(
  <Provider extraArgument={extraArgument}>
    <BrowserRouter>
      <RouterListener />
      <Routes>
        <Route
          path="/"
          element={
            <PublicRoute>
              <Site />
            </PublicRoute>
          }
        />
        <Route
          path="*"
          element={
            <PrivateRoute>
              <MainApp />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  </Provider>,
);
