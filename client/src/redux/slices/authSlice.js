import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

// Register
export const register = createAsyncThunk(
  "auth/register",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/register", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  }
);

// Login
export const login = createAsyncThunk(
  "auth/login",
  async (data, { rejectWithValue }) => {
    try {
      const res = await api.post("/auth/login", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  }
);

// Logout
export const logout = createAsyncThunk("auth/logout", async () => {
  await api.post("/auth/logout");
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user:    null,
    token:   localStorage.getItem("token") || null,
    loading: false,
    error:   null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
    setToken:   (state, action) => { state.token = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(register.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
        state.token   = action.payload.accessToken;
        localStorage.setItem("token", action.payload.accessToken);
      })
      .addCase(register.rejected,  (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      })
      // Login
      .addCase(login.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user    = action.payload;
        state.token   = action.payload.accessToken;
        localStorage.setItem("token", action.payload.accessToken);
      })
      .addCase(login.rejected,  (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user  = null;
        state.token = null;
        localStorage.removeItem("token");
      });
  },
});

export const { clearError, setToken } = authSlice.actions;
export default authSlice.reducer;