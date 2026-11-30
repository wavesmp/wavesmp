import type {
  CognitoAuthOpts,
  GoogleAuthOpts,
} from "src/config/configTypes.ts";

import type { SignUpResult } from "src/auth/cognito.ts";
import { Cognito } from "src/auth/cognito.ts";
import { Google } from "src/auth/google.ts";

/* Identity providers and their options */
interface AuthOpts {
  google?: GoogleAuthOpts;
  /* Email/password sign in */
  cognito?: CognitoAuthOpts;
}

type Idp = keyof AuthOpts;

/* What every identity provider supports */
interface IdentityProvider {
  signIn: () => Promise<string>;
  signOut: () => Promise<void>;
  tryAutoLogin: () => Promise<string | null>;
  renderButton: (
    element: HTMLElement,
    onSignIn: (token: string) => void,
  ) => void;
}

class Auth {
  idps: Partial<Record<Idp, IdentityProvider>>;
  cognito: Cognito | null;

  /* storage keeps the Cognito session across page loads */
  constructor(authOpts: AuthOpts, storage: Storage | null = null) {
    this.idps = {};
    this.cognito = null;
    if (authOpts.google) {
      this.idps.google = new Google(authOpts.google);
    }
    if (authOpts.cognito) {
      if (!storage) {
        throw new Error("Cognito sign in requires storage");
      }
      this.cognito = new Cognito(authOpts.cognito, storage);
      this.idps.cognito = this.cognito;
    }
  }

  hasIdp(idp: string): boolean {
    return idp in this.idps;
  }

  getIdp(idp: string): IdentityProvider {
    const provider = idp in this.idps ? this.idps[idp as Idp] : undefined;
    if (!provider) {
      throw new Error(`Unknown identity provider: ${idp}`);
    }
    return provider;
  }

  /* The identity provider for email/password sign in */
  getPasswordIdp(idp: string): Cognito {
    if (idp !== "cognito" || !this.cognito) {
      throw new Error(`Not a password identity provider: ${idp}`);
    }
    return this.cognito;
  }

  async signIn(idp: string): Promise<string> {
    return this.getIdp(idp).signIn();
  }

  async signInWithPassword(
    idp: string,
    email: string,
    password: string,
  ): Promise<string> {
    return this.getPasswordIdp(idp).signInWithPassword(email, password);
  }

  async signUp(
    idp: string,
    email: string,
    password: string,
    name: string,
  ): Promise<SignUpResult> {
    return this.getPasswordIdp(idp).signUp(email, password, name);
  }

  async confirmSignUp(idp: string, email: string, code: string): Promise<void> {
    await this.getPasswordIdp(idp).confirmSignUp(email, code);
  }

  async resendSignUpCode(idp: string, email: string): Promise<void> {
    await this.getPasswordIdp(idp).resendSignUpCode(email);
  }

  async forgotPassword(idp: string, email: string): Promise<void> {
    await this.getPasswordIdp(idp).forgotPassword(email);
  }

  async confirmForgotPassword(
    idp: string,
    email: string,
    code: string,
    password: string,
  ): Promise<void> {
    await this.getPasswordIdp(idp).confirmForgotPassword(email, code, password);
  }

  renderButton(
    idp: string,
    element: HTMLElement,
    onSignIn: (token: string) => void,
  ): void {
    this.getIdp(idp).renderButton(element, onSignIn);
  }

  async signOut(idp: string): Promise<void> {
    await this.getIdp(idp).signOut();
  }

  /* If the user is already logged in, return the token.
   * Otherwise, return null */
  async tryAutoLogin(idp: string): Promise<string | null> {
    return this.getIdp(idp).tryAutoLogin();
  }
}

export { Auth };
export type { AuthOpts, IdentityProvider };
