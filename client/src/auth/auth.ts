import type { GoogleAuthOpts } from "src/config/configTypes.ts";

import { Google } from "src/auth/google.ts";
import { Testing } from "src/auth/testing.ts";

/* Identity providers and their options */
interface AuthOpts {
  google?: GoogleAuthOpts; // Optional. Skipped in unit tests
}

/* Identity providers and their instantiated classes */
interface Idps {
  testing: Testing;
  google?: Google;
}

type IdpKey = keyof Idps;
type Idp = NonNullable<Idps[IdpKey]>;

class Auth {
  idps: Idps;

  constructor(authOpts: AuthOpts) {
    this.idps = { testing: new Testing() };
    if (authOpts.google) {
      this.idps.google = new Google(authOpts.google);
    }
  }

  getIdp(idp: IdpKey): Idp {
    const provider = this.idps[idp];
    if (!provider) {
      throw new Error(`Unknown identity provider: ${idp}`);
    }
    return provider;
  }

  async signIn(idp: IdpKey): Promise<string> {
    return this.getIdp(idp).signIn();
  }

  renderButton(
    idp: IdpKey,
    element: HTMLElement,
    onSignIn: (token: string) => void,
  ): void {
    this.getIdp(idp).renderButton(element, onSignIn);
  }

  async signOut(idp: IdpKey): Promise<void> {
    await this.getIdp(idp).signOut();
  }

  /* If the user is already logged in, return the token.
   * Otherwise, return null */
  async tryAutoLogin(idp: IdpKey): Promise<string | null> {
    return this.getIdp(idp).tryAutoLogin();
  }
}

export { Auth };
export type { AuthOpts, IdpKey };
