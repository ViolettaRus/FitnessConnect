import authReducer, { signIn, signOut } from "./authSlice";

describe("authSlice", () => {
  it("stores signed in user in state", () => {
    const state = authReducer(
      { session: null },
      signIn({ id: "coach", email: "coach@example.com", role: "coach" })
    );

    expect(state.session).toEqual({
      id: "coach",
      email: "coach@example.com",
      role: "coach",
    });
  });

  it("removes session on sign out", () => {
    const state = authReducer(
      { session: { id: "client", email: "client@example.com", role: "client" } },
      signOut()
    );

    expect(state.session).toBeNull();
  });
});
