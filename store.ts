import AsyncStorage from "@react-native-async-storage/async-storage";
import { configureStore } from "@reduxjs/toolkit";
import devToolsEnhancer from "redux-devtools-expo-dev-plugin";
import {
  persistReducer,
  persistStore,
} from "redux-persist";
import authReducer from "./redux/slices/authSlice";
import cartReducer from "./redux/slices/cartSlice";
import notificationsReducer from "./redux/slices/notificationSlice";
import retailerReducer from "./redux/slices/retailerSlice";
import wishlistReducer from "./redux/slices/wishlistSlice";
import { baseApi } from "./services/baseApi";
// ✅ Persist only USER (not token)
const authPersistConfig = {
  key: "auth",
  storage: AsyncStorage,
  whitelist: ["user"], // 🔥 important
  devTools: __DEV__,
};

const persistedAuthReducer = persistReducer(
  authPersistConfig,
  authReducer
);

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: persistedAuthReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    retailer: retailerReducer,
    notifications: notificationsReducer,
  },
  middleware: (gDM) =>
    gDM({
      serializableCheck: false,
    }).concat(baseApi.middleware),
    enhancers: (getDefaultEnhancers) =>
    getDefaultEnhancers().concat(devToolsEnhancer()),
  devTools:false,
});

export const persistor = persistStore(store);
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;