import type {
  AuthenticationResultType,
  CognitoIdentityProviderClient,
} from "@aws-sdk/client-cognito-identity-provider";

import type { CognitoAuthOpts } from "src/config/configTypes.ts";

/* The refresh token keeps the user signed in across page loads */
const REFRESH_TOKEN_KEY = "cognitoRefreshToken";

/* Refresh the ID token a little before it expires */
const EXPIRY_MARGIN_MS = 5 * 60 * 1000;

interface SignUpResult {
  /* False when the user must enter the code emailed to them */
  confirmed: boolean;
}

/* The SDK is only needed once the user signs in with a password,
 * so it is loaded as a separate chunk */
async function loadSdk(): Promise<
  typeof import("@aws-sdk/client-cognito-identity-provider")
> {
  return import("@aws-sdk/client-cognito-identity-provider");
}

/* SDK errors are named after the Cognito exception */
function isErrNamed(err: unknown, name: string): boolean {
  return err instanceof Error && err.name === name;
}

/* Email/password sign in with a Cognito user pool. Users sign in with
 * their email as the username. The ID token is what the server verifies
 * and what S3 credentials are assumed with, as for Google */
class Cognito {
  opts: CognitoAuthOpts;
  storage: Storage;
  token: string | null;
  expiresAt: number;
  client: Promise<CognitoIdentityProviderClient> | null;
  refresh: Promise<string | null> | null;

  constructor(opts: CognitoAuthOpts, storage: Storage) {
    this.opts = opts;
    this.storage = storage;
    this.token = null;
    this.expiresAt = 0;
    this.client = null;
    this.refresh = null;
  }

  async getClient(): Promise<CognitoIdentityProviderClient> {
    this.client ??= loadSdk().then(
      ({ CognitoIdentityProviderClient: Client }) =>
        new Client({ region: this.opts.region }),
    );
    return this.client;
  }

  renderButton(): void {
    throw new Error("Email sign in does not render a button");
  }

  async signIn(): Promise<string> {
    const token = await this.tryAutoLogin();
    if (!token) {
      throw new Error("Enter your email and password to sign in");
    }
    return token;
  }

  async signInWithPassword(email: string, password: string): Promise<string> {
    const { InitiateAuthCommand } = await loadSdk();
    const client = await this.getClient();
    const { AuthenticationResult, ChallengeName } = await client.send(
      new InitiateAuthCommand({
        AuthFlow: "USER_PASSWORD_AUTH",
        ClientId: this.opts.clientId,
        AuthParameters: { USERNAME: email, PASSWORD: password },
      }),
    );
    if (!AuthenticationResult) {
      throw new Error(
        `Unsupported sign in challenge: ${ChallengeName ?? "unknown"}`,
      );
    }
    return this.setTokens(AuthenticationResult);
  }

  async signUp(
    email: string,
    password: string,
    name: string,
  ): Promise<SignUpResult> {
    const { SignUpCommand } = await loadSdk();
    const client = await this.getClient();
    const userAttributes = [{ Name: "email", Value: email }];
    if (name) {
      userAttributes.push({ Name: "name", Value: name });
    }
    const { UserConfirmed } = await client.send(
      new SignUpCommand({
        ClientId: this.opts.clientId,
        Username: email,
        Password: password,
        UserAttributes: userAttributes,
      }),
    );
    return { confirmed: UserConfirmed ?? false };
  }

  async confirmSignUp(email: string, code: string): Promise<void> {
    const { ConfirmSignUpCommand } = await loadSdk();
    const client = await this.getClient();
    await client.send(
      new ConfirmSignUpCommand({
        ClientId: this.opts.clientId,
        Username: email,
        ConfirmationCode: code,
      }),
    );
  }

  async resendSignUpCode(email: string): Promise<void> {
    const { ResendConfirmationCodeCommand } = await loadSdk();
    const client = await this.getClient();
    await client.send(
      new ResendConfirmationCodeCommand({
        ClientId: this.opts.clientId,
        Username: email,
      }),
    );
  }

  async forgotPassword(email: string): Promise<void> {
    const { ForgotPasswordCommand } = await loadSdk();
    const client = await this.getClient();
    await client.send(
      new ForgotPasswordCommand({
        ClientId: this.opts.clientId,
        Username: email,
      }),
    );
  }

  async confirmForgotPassword(
    email: string,
    code: string,
    password: string,
  ): Promise<void> {
    const { ConfirmForgotPasswordCommand } = await loadSdk();
    const client = await this.getClient();
    await client.send(
      new ConfirmForgotPasswordCommand({
        ClientId: this.opts.clientId,
        Username: email,
        ConfirmationCode: code,
        Password: password,
      }),
    );
  }

  async signOut(): Promise<void> {
    const refreshToken = this.storage.getItem(REFRESH_TOKEN_KEY);
    this.token = null;
    this.expiresAt = 0;
    this.storage.removeItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      return;
    }
    /* Revoking is best effort. The user is signed out locally either way */
    try {
      const { RevokeTokenCommand } = await loadSdk();
      const client = await this.getClient();
      await client.send(
        new RevokeTokenCommand({
          ClientId: this.opts.clientId,
          Token: refreshToken,
        }),
      );
    } catch (err) {
      console.log("Failed to revoke refresh token");
      console.log(err);
    }
  }

  /* If the user is already logged in, return the token.
   * Otherwise, return null */
  async tryAutoLogin(): Promise<string | null> {
    if (this.token && Date.now() < this.expiresAt) {
      return this.token;
    }
    const refreshToken = this.storage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) {
      return null;
    }
    this.refresh ??= this.refreshTokens(refreshToken).finally(() => {
      this.refresh = null;
    });
    return this.refresh;
  }

  async refreshTokens(refreshToken: string): Promise<string | null> {
    const { InitiateAuthCommand } = await loadSdk();
    const client = await this.getClient();
    try {
      const { AuthenticationResult } = await client.send(
        new InitiateAuthCommand({
          AuthFlow: "REFRESH_TOKEN_AUTH",
          ClientId: this.opts.clientId,
          AuthParameters: { REFRESH_TOKEN: refreshToken },
        }),
      );
      if (!AuthenticationResult) {
        return null;
      }
      return this.setTokens(AuthenticationResult);
    } catch (err) {
      /* An expired or revoked refresh token means the user is signed out.
       * Other errors (e.g. the network) leave the session to retry later */
      if (isErrNamed(err, "NotAuthorizedException")) {
        this.storage.removeItem(REFRESH_TOKEN_KEY);
        return null;
      }
      throw err;
    }
  }

  setTokens({
    IdToken,
    ExpiresIn,
    RefreshToken,
  }: AuthenticationResultType): string {
    if (!IdToken || ExpiresIn === undefined) {
      throw new Error("Cognito did not return an ID token");
    }
    this.token = IdToken;
    this.expiresAt = Date.now() + ExpiresIn * 1000 - EXPIRY_MARGIN_MS;
    /* Only returned on sign in, or on refresh when rotation is enabled */
    if (RefreshToken) {
      this.storage.setItem(REFRESH_TOKEN_KEY, RefreshToken);
    }
    return IdToken;
  }
}

export { Cognito, isErrNamed };
export type { SignUpResult };
