class Testing {
  renderButton(): void {
    throw new Error("Testing sign in button not implemented");
  }

  async signIn(): Promise<string> {
    return Promise.resolve("test-ui-token");
  }

  async signOut(): Promise<void> {
    return Promise.resolve();
  }

  /* If the user is already logged in, return the token.
   * Otherwise, return null */
  async tryAutoLogin(): Promise<string | null> {
    return Promise.resolve("test-ui-auto-token");
  }
}

export { Testing };
