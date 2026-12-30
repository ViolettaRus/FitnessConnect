import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AuthSession } from "../shared/auth";
import type { RootState } from "./store";

interface AuthState {
  session: AuthSession | null;
}

const initialState: AuthState = { session: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    signIn(state, action: PayloadAction<AuthSession>) {
      state.session = action.payload;
    },
    signOut(state) {
      state.session = null;
    },
  },
});

export const { signIn, signOut } = authSlice.actions;
export const selectAuthSession = (state: RootState) => state.auth.session;
export default authSlice.reducer;
