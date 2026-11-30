import type { TrackSource } from "src/types/trackTypes";

/* Options for S3 storage of tracks */
interface S3Opts {
  /* Role ARN for storing tracks in S3 */
  roleArn: string;
  /* Bucket for storing tracks */
  bucketName: string;
  /* AWS region */
  regionName: string;
  /* null for google */
  providerId: string | null;
}

/* Auth opts are passed into google.accounts.id.initialize */
type GoogleAuthOpts = Omit<google.accounts.id.IdConfiguration, "callback">;

/* Email/password sign in with a Cognito user pool */
interface CognitoAuthOpts {
  /* AWS region of the user pool, e.g. us-west-2 */
  region: string;
  /* User pool app client id. The client must have no secret and allow the
   * USER_PASSWORD_AUTH and REFRESH_TOKEN_AUTH flows */
  clientId: string;
}

/* The shape of src/config/config.ts (see config.example.ts) */
interface Config {
  googleAuthOpts: GoogleAuthOpts;
  /* Optional. Without it, only Google sign in is offered */
  cognitoAuthOpts?: CognitoAuthOpts;
  s3Opts: S3Opts;
  defaultTrackSource: TrackSource;
  /* Waves websocket server url */
  server: string;
}

export type { CognitoAuthOpts, Config, GoogleAuthOpts, S3Opts };
