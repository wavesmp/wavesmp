/* A message for a failed sign in. Google sign in errors have an error
 * field, and Cognito SDK errors are Errors with a readable message */
function getErrMessage(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (typeof err === "object" && err !== null && "error" in err) {
    const { error } = err;
    if (typeof error === "string" && error) {
      return error;
    }
  }
  return String(err);
}

export { getErrMessage };
