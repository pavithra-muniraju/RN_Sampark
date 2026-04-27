import { createSlice } from "@reduxjs/toolkit";

type AuthState = {
  token: string | null;   // runtime only
  user: UserData | null;  // persisted
};


type UserData = {
  role: "PDSE" | "PDSM" | 'HGPD' | 'TPSM' | 'ZPSM' | null;
  pdse_code?: string | null;
  pdsm_code?: string | null;
  hgpd_code?: string | null;
  name?: string;
  email?: string;
  username?: string;
  user_code?: string;
  userId?: string;
  mobile_number?: string;
  attendanceFlag?: boolean;
  can_order?: boolean;
  company?: string;
  dateOfJoining?: string;
  hierarchy?: HierarchyNode
};

const initialState: AuthState = {
  token: null,
  user: null,
};

export type HierarchyNode = {
  role: "ADMIN" | "TPSM" | "HGPD" | "PDSM" | "PDSE";
  name: string;
  userName?: string;
  userCode: string;
  children: HierarchyNode[];
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth(state, action) {
      const { token, ...rest } = action.payload;

      state.token = token;   // NOT persisted
      state.user = rest;     // persisted
    },

    setToken(state, action) {
      state.token = action.payload; // used on app start
    },

    logout(state) {
      state.token = null;
      state.user = null;
    },
  },
});

export const { setAuth, setToken, logout } = authSlice.actions;
export default authSlice.reducer;