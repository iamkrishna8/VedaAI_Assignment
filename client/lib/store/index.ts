import { configureStore } from "@reduxjs/toolkit";
import assignmentFormReducer from "./assignmentFormSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      assignmentForm: assignmentFormReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
