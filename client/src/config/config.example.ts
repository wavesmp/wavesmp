import type { Config } from "src/config/configTypes";

const config: Config = {
  /* Auth opts are passed into google.accounts.id.initialize.
   * client_id is required. See IdConfiguration for more options:
   * https://developers.google.com/identity/gsi/web/reference/js-reference */
  googleAuthOpts: {
    client_id: "REPLACE_ME",
    /* Additional opts here, if needed */
  },
  /* Optional email/password sign in with a Cognito user pool.
   * Remove to only offer Google sign in. See aws/README.md */
  cognitoAuthOpts: {
    region: "REPLACE_ME",
    clientId: "REPLACE_ME",
  },
  s3Opts: {
    /* Role ARN for storing tracks in S3 */
    roleArn: "REPLACE_ME",
    /* Bucket for storing tracks */
    bucketName: "REPLACE_ME",
    /* AWS region */
    regionName: "REPLACE_ME",
    /* null for google */
    providerId: null,
  },
  defaultTrackSource: "s3",
  /* Waves websocket server url */
  server: "wss://www.HOST_NAME/ws",
};

export { config };
