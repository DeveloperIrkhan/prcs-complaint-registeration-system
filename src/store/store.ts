import { userApi } from "@/features/UserAPI";
import { complaintsApi } from "@/features/complaintApi";
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    [complaintsApi.reducerPath]: complaintsApi.reducer,
    [userApi.reducerPath]: userApi.reducer
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware()
      .concat(complaintsApi.middleware)
      .concat(userApi.middleware)
});

export type RootStore = ReturnType<typeof store.getState>;
export type AppDispatch = ReturnType<typeof store.dispatch>;
