import { configureStore } from "@reduxjs/toolkit";
import authReducer    from "./slices/authSlice";
import projectReducer from "./slices/projectSlice";
import taskReducer    from "./slices/taskSlice";
import messageReducer from "./slices/messageSlice";

const store = configureStore({
  reducer: {
    auth:     authReducer,
    projects: projectReducer,
    tasks:    taskReducer,
    messages: messageReducer,
  },
});

export default store;