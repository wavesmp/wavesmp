class Testing {
  renderButton(): void {
    throw new Error("Testing sign in button not implemented");
  }

  signIn(): string {
    return "test_ui_token";
  }

  signOut(): void {
    // intentional no-op to satisfy Auth class
  }

  tryAutoLogin(): string {
    return "test_ui_auto_token";
  }
}

export { Testing };
