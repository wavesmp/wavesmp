import type { GoogleAuthOpts } from "src/config/configTypes.ts";

import { Google } from "src/auth/google.ts";
import { Testing } from "src/auth/testing.ts";

/* Identity providers and their options */
interface AuthOpts {
  google: GoogleAuthOpts;
}

/* Identity providers and their instantiated classes */
interface Idps {
  google: Google;
  testing: Testing;
}

type IdpKey = keyof Idps;

class Auth {
  idps: Idps;

  constructor(authOpts: AuthOpts) {
    this.idps = { google: new Google(authOpts.google), testing: new Testing() };
  }

  async signIn(idp: IdpKey): Promise<string> {
    return this.idps[idp].signIn();
  }

  renderButton(
    idp: IdpKey,
    element: HTMLElement,
    onSignIn: (token: string) => void,
  ): void {
    this.idps[idp].renderButton(element, onSignIn);
  }

  async signOut(idp: IdpKey): Promise<void> {
    await this.idps[idp].signOut();
  }

  /* If the user is already logged in, return the token.
   * Otherwise, return null */
  async tryAutoLogin(idp: IdpKey): Promise<string | null> {
    return this.idps[idp].tryAutoLogin();
  }
}

export { Auth };
export type { AuthOpts, IdpKey };
