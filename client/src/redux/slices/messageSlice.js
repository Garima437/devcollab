import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

export const fetchMessages = createAsyncThunk(
  "messages/fetch",
  async (projectId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/messages/${projectId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response.data.message);
    }
  }
);

const messageSlice = createSlice({
  name: "messages",
  initialState: {
    messages: [],
    loading:  false,
    error:    null,
  },
  reducers: {
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMessages.pending,   (state) => { state.loading = true; })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading  = false;
        state.messages = action.payload;
      })
      .addCase(fetchMessages.rejected,  (state, action) => {
        state.loading = false;
        state.error   = action.payload;
      });
  },
});

export const { addMessage } = messageSlice.actions;
export default messageSlice.reducer;