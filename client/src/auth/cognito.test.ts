import type { CognitoIdentityProviderClient } from "@aws-sdk/client-cognito-identity-provider";
import { assert, describe, expect, it, vi } from "vitest";

import { Auth } from "src/auth/auth.ts";
import { Cognito, isErrNamed } from "src/auth/cognito.ts";

const REFRESH_TOKEN_KEY = "cognitoRefreshToken";
const OPTS = { region: "us-west-2", clientId: "testClientId" };
const EMAIL = "test@wavesmusicplayer.com";
const PASSWORD = "testPassword";

/* An in-memory Storage */
function createStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length(): number {
      return items.size;
    },
    clear: (): void => {
      items.clear();
    },
    getItem: (key: string): string | null => items.get(key) ?? null,
    key: (index: number): string | null => [...items.keys()][index] ?? null,
    removeItem: (key: string): void => {
      items.delete(key);
    },
    setItem: (key: string, value: string): void => {
      items.set(key, value);
    },
  };
}

interface SentCommand {
  constructor: { name: string };
  input: Record<string, unknown>;
}

/* A Cognito whose SDK client returns the given responses, in order */
function createCognito(
  responses: (object | Error)[],
  storage = createStorage(),
): { cognito: Cognito; sent: SentCommand[]; storage: Storage } {
  const cognito = new Cognito(OPTS, storage);
  const sent: SentCommand[] = [];
  const send = vi.fn(async (command: SentCommand) => {
    sent.push(command);
    const response = responses.shift();
    if (response instanceof Error) {
      throw response;
    }
    return Promise.resolve(response ?? {});
  });
  vi.spyOn(cognito, "getClient").mockResolvedValue({
    send,
  } as unknown as CognitoIdentityProviderClient);
  return { cognito, sent, storage };
}

function namedErr(name: string): Error {
  const err = new Error(`${name} message`);
  err.name = name;
  return err;
}

const AUTH_RESULT = {
  AuthenticationResult: {
    IdToken: "idToken1",
    ExpiresIn: 3600,
    RefreshToken: "refreshToken1",
  },
};

describe("#Cognito()", () => {
  it("signs in with a password and stores the refresh token", async () => {
    const { cognito, sent, storage } = createCognito([AUTH_RESULT]);

    const token = await cognito.signInWithPassword(EMAIL, PASSWORD);

    assert.strictEqual(token, "idToken1");
    assert.strictEqual(storage.getItem(REFRESH_TOKEN_KEY), "refreshToken1");
    assert.strictEqual(sent[0]?.constructor.name, "InitiateAuthCommand");
    assert.deepEqual(sent[0]?.input, {
      AuthFlow: "USER_PASSWORD_AUTH",
      ClientId: OPTS.clientId,
      AuthParameters: { USERNAME: EMAIL, PASSWORD },
    });
    /* The token is reused until it expires */
    assert.strictEqual(await cognito.tryAutoLogin(), "idToken1");
    assert.lengthOf(sent, 1);
  });

  it("rejects unsupported challenges", async () => {
    const { cognito } = createCognito([
      { ChallengeName: "NEW_PASSWORD_REQUIRED" },
    ]);
    await expect(cognito.signInWithPassword(EMAIL, PASSWORD)).rejects.toThrow(
      "NEW_PASSWORD_REQUIRED",
    );
  });

  it("auto login without a refresh token", async () => {
    const { cognito, sent } = createCognito([]);
    assert.isNull(await cognito.tryAutoLogin());
    assert.lengthOf(sent, 0);
    await expect(cognito.signIn()).rejects.toThrow("email and password");
  });

  it("auto login refreshes the token once for concurrent callers", async () => {
    const storage = createStorage();
    storage.setItem(REFRESH_TOKEN_KEY, "refreshToken1");
    const { cognito, sent } = createCognito(
      [{ AuthenticationResult: { IdToken: "idToken2", ExpiresIn: 3600 } }],
      storage,
    );

    const tokens = await Promise.all([
      cognito.tryAutoLogin(),
      cognito.tryAutoLogin(),
    ]);

    assert.deepEqual(tokens, ["idToken2", "idToken2"]);
    assert.lengthOf(sent, 1);
    assert.deepEqual(sent[0]?.input, {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      ClientId: OPTS.clientId,
      AuthParameters: { REFRESH_TOKEN: "refreshToken1" },
    });
    /* Without rotation, the refresh token is kept */
    assert.strictEqual(storage.getItem(REFRESH_TOKEN_KEY), "refreshToken1");
  });

  it("auto login with a revoked refresh token signs out", async () => {
    const storage = createStorage();
    storage.setItem(REFRESH_TOKEN_KEY, "refreshToken1");
    const { cognito } = createCognito(
      [namedErr("NotAuthorizedException")],
      storage,
    );

    assert.isNull(await cognito.tryAutoLogin());
    assert.isNull(storage.getItem(REFRESH_TOKEN_KEY));
  });

  it("auto login keeps the session on other errors", async () => {
    const storage = createStorage();
    storage.setItem(REFRESH_TOKEN_KEY, "refreshToken1");
    const networkErr = new Error("Network error");
    const { cognito } = createCognito([networkErr], storage);

    await expect(cognito.tryAutoLogin()).rejects.toBe(networkErr);
    assert.strictEqual(storage.getItem(REFRESH_TOKEN_KEY), "refreshToken1");
  });

  it("signs out and revokes the refresh token", async () => {
    const { cognito, sent, storage } = createCognito([AUTH_RESULT, {}]);
    await cognito.signInWithPassword(EMAIL, PASSWORD);

    await cognito.signOut();

    assert.isNull(storage.getItem(REFRESH_TOKEN_KEY));
    assert.isNull(await cognito.tryAutoLogin());
    assert.strictEqual(sent[1]?.constructor.name, "RevokeTokenCommand");
    assert.deepEqual(sent[1]?.input, {
      ClientId: OPTS.clientId,
      Token: "refreshToken1",
    });
  });

  it("signs out even if revoking fails", async () => {
    const { cognito, storage } = createCognito([
      AUTH_RESULT,
      new Error("Network error"),
    ]);
    await cognito.signInWithPassword(EMAIL, PASSWORD);
    vi.spyOn(console, "log").mockReturnValue(undefined);

    await cognito.signOut();

    assert.isNull(storage.getItem(REFRESH_TOKEN_KEY));
  });

  it("signs up with the email as the username", async () => {
    const { cognito, sent } = createCognito([{ UserConfirmed: false }]);

    const result = await cognito.signUp(EMAIL, PASSWORD, "Test Name");

    assert.deepEqual(result, { confirmed: false });
    assert.strictEqual(sent[0]?.constructor.name, "SignUpCommand");
    assert.deepEqual(sent[0]?.input, {
      ClientId: OPTS.clientId,
      Username: EMAIL,
      Password: PASSWORD,
      UserAttributes: [
        { Name: "email", Value: EMAIL },
        { Name: "name", Value: "Test Name" },
      ],
    });
  });

  it("signs up without a name", async () => {
    const { cognito, sent } = createCognito([{ UserConfirmed: true }]);
    assert.deepEqual(await cognito.signUp(EMAIL, PASSWORD, ""), {
      confirmed: true,
    });
    assert.deepEqual(sent[0]?.input.UserAttributes, [
      { Name: "email", Value: EMAIL },
    ]);
  });

  it("confirms sign up and password resets", async () => {
    const { cognito, sent } = createCognito([]);

    await cognito.confirmSignUp(EMAIL, "123456");
    await cognito.resendSignUpCode(EMAIL);
    await cognito.forgotPassword(EMAIL);
    await cognito.confirmForgotPassword(EMAIL, "654321", "newPassword");

    assert.deepEqual(
      sent.map(({ constructor, input }) => [constructor.name, input]),
      [
        [
          "ConfirmSignUpCommand",
          {
            ClientId: OPTS.clientId,
            Username: EMAIL,
            ConfirmationCode: "123456",
          },
        ],
        [
          "ResendConfirmationCodeCommand",
          { ClientId: OPTS.clientId, Username: EMAIL },
        ],
        ["ForgotPasswordCommand", { ClientId: OPTS.clientId, Username: EMAIL }],
        [
          "ConfirmForgotPasswordCommand",
          {
            ClientId: OPTS.clientId,
            Username: EMAIL,
            ConfirmationCode: "654321",
            Password: "newPassword",
          },
        ],
      ],
    );
  });

  it("does not render a button", () => {
    const { cognito } = createCognito([]);
    assert.throws(() => {
      cognito.renderButton();
    }, "does not render a button");
  });

  it("#isErrNamed()", () => {
    assert.isTrue(
      isErrNamed(namedErr("CodeMismatchException"), "CodeMismatchException"),
    );
    assert.isFalse(isErrNamed(new Error("other"), "CodeMismatchException"));
    assert.isFalse(
      isErrNamed("CodeMismatchException", "CodeMismatchException"),
    );
  });
});

describe("#Auth()", () => {
  it("uses cognito for password sign in", async () => {
    const auth = new Auth({ cognito: OPTS }, createStorage());
    assert.isTrue(auth.hasIdp("cognito"));
    assert.isFalse(auth.hasIdp("google"));

    const cognito = auth.getPasswordIdp("cognito");
    const signInSpy = vi
      .spyOn(cognito, "signInWithPassword")
      .mockResolvedValue("idToken1");
    assert.strictEqual(
      await auth.signInWithPassword("cognito", EMAIL, PASSWORD),
      "idToken1",
    );
    expect(signInSpy).toHaveBeenCalledExactlyOnceWith(EMAIL, PASSWORD);
  });

  it("rejects password sign in for other idps", () => {
    const auth = new Auth({});
    assert.throws(() => auth.getPasswordIdp("cognito"), "Not a password");
    assert.throws(() => auth.getPasswordIdp("google"), "Not a password");
    assert.throws(() => new Auth({ cognito: OPTS }), "requires storage");
  });
});
