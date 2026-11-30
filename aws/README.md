# AWS S3 bucket set up

In order for authenticated users to upload tracks
to S3, the role and policy should be configured.

Users sign in with Google, or optionally with an email and password
through a Cognito user pool. Either way, the browser assumes the role
with the user's ID token, and the policy limits each user to their
own prefix in the bucket (`google/<sub>/` or `cognito/<sub>/`).

# Requirements

- An AWS S3 bucket
- Optionally, a Cognito user pool for email/password sign in (see below)

# Instructions

- Create the policy after substituting the bucket name
- Create the role after substituting the Google client id
- Attach the policy to the role

Without email/password sign in, remove the Cognito statement from
`role.json` and the `cognito/` resource from `policy.json`.

# Email/password sign in (Cognito)

- Create a Cognito user pool:
  - Sign in with email (email as the username)
  - Self registration enabled, with email verification by code
  - Optionally require the `name` attribute (the client sends it on sign up)
- Create an app client for the pool:
  - Public client (no client secret)
  - Auth flows: `ALLOW_USER_PASSWORD_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH`
  - Token revocation enabled (the default), so sign out revokes the refresh token
- Add an IAM OIDC identity provider for the pool:
  - Provider URL: `https://cognito-idp.REGION.amazonaws.com/USER_POOL_ID`
  - Audience: the app client id
- In `role.json` and `policy.json`, substitute `ACCOUNT_ID`, `REGION`,
  `USER_POOL_ID` and `COGNITO_CLIENT_ID`
- Set `cognitoAuthOpts` in the client config and `auth.cognito` in the
  server config
