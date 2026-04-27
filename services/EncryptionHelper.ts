import { AppConstant } from "@/constants/Constant";
import { fetchBaseQuery } from "@reduxjs/toolkit/query";
import { Mutex } from 'async-mutex';
import CryptoJS from "crypto-js";
import Constants from "expo-constants";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { ApiConstant } from "./apiEndPoints";
import { getAccessToken, getToken, removeToken } from "./authStorage";


export const devLog = (...args: any[]) => {
  if (__DEV__) console.log(...args);
};

const mutex = new Mutex();

const {
  API_BASE_URL,
  OFFER_SECURITY_UTIL_KEY,
  OFFER_SECURITY_UTIL_INIT_VECTOR,
} = Constants.expoConfig?.extra ?? {};

if (!API_BASE_URL || !OFFER_SECURITY_UTIL_KEY || !OFFER_SECURITY_UTIL_INIT_VECTOR) {
  throw new Error("Missing API encryption environment variables");
}

const AES_KEY = CryptoJS.enc.Utf8.parse(OFFER_SECURITY_UTIL_KEY);
const AES_IV = CryptoJS.enc.Utf8.parse(OFFER_SECURITY_UTIL_INIT_VECTOR);

const isProbablyBase64 = (str: string) =>
  /^[A-Za-z0-9+/=]+$/.test(str) && str.length % 4 === 0;

export const encrypt = (plainText: string): string => {
  if (__DEV__) console.log("Encrypting:", plainText);
  const encrypted = CryptoJS.AES.encrypt(plainText, AES_KEY, {
    iv: AES_IV,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  }).ciphertext.toString(CryptoJS.enc.Base64);
  if (__DEV__) console.log("Encrypted request:", encrypted);
  return encrypted;
};

export const decrypt = (cipherText: string): any => {
  try {
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: CryptoJS.enc.Base64.parse(cipherText) } as any,
      AES_KEY,
      { iv: AES_IV, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
    );
    const plain = decrypted.toString(CryptoJS.enc.Utf8);
    try {
      return JSON.parse(plain);
    } catch {
      return plain;
    }
  } catch (e) {
    if (__DEV__) console.log("Decrypt failed:", e);
    return null;
  }
};

export const decryptApiResponse = (data: string) => {
  try {
    // Step 1: try parsing JSON wrapper
    const parsed = JSON.parse(data);

    // Step 2: check encrypted wrapper format
    if (
      parsed?.enResponse === true &&
      typeof parsed.response === "string"
    ) {
      return decrypt(parsed.response);
    }

    // Step 3: if the JSON result is itself a Base64 string, it's a JSON-quoted cipher
    if (typeof parsed === "string" && isProbablyBase64(parsed)) {
      return decrypt(parsed);
    }

    // Not encrypted wrapper → return parsed JSON
    return parsed;
  } catch {
    // Not JSON → treat as raw encrypted string
    return decrypt(data);
  }
};


export const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  responseHandler: "text",
  credentials: 'include',
  prepareHeaders: async (headers, { getState, endpoint, type }) => {
    // ✅ Do NOT set Content-Type for FormData uploads
    const isFormData =
      typeof endpoint === 'string'
        ? false
        : (endpoint as any)?.body instanceof FormData;

    if (!isFormData) {
      headers.set("Content-Type", "application/json");
    }
    // else: let the browser set multipart/form-data with boundary

    // Token logic remains the same
    let token = Platform.OS === "web"
      ? await getToken()
      : await SecureStore.getItemAsync("token") || AppConstant.Token;

    if (token) {
      //NOSONAR
      token = token.replaceAll(/(^"|"$)/g, '').trim();
      headers.set("Authorization", `Bearer ${token}`);
    }

    return headers;
  },
});

import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import { getMobileNumber, saveToken } from "./authStorage.web";
export const baseQueryWithReauth: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extra) => {
  await mutex.waitForUnlock();

  const url = typeof args === "string" ? args : args.url;
  const method = typeof args === "string" ? "GET" : args.method ?? "GET";
  const body = typeof args === "string" ? undefined : args.body;

  devLog("➡️ API CALL");
  devLog("Base URL :", API_BASE_URL);
  devLog("Endpoint :", url);
  devLog("Method   :", method);
  if (body) {
    devLog(
      "Payload  :",
      typeof body === "object" ? JSON.stringify(body).slice(0, 200) : body
    );
  }

  let result = await rawBaseQuery(args, api, extra);

  // ✅ Success log
  if (result.data) {
    devLog("✅ API SUCCESS :", url);
  }

  // 🔓 Decrypt success
  if (result.data && typeof result.data === "string") {
    const decrypted = decryptApiResponse(result.data);
    devLog("🔓 Decrypted response :", decrypted);
    result.data = decrypted ?? result.data;
  }

  // ❌ Error log
  if (result.error) {
    devLog("❌ API ERROR :", url);
    devLog("Status     :", result.error.status);
    devLog("Raw Error  :", result.error.data);
  }

  // 🔓 Decrypt error
  if (result.error?.data && typeof result.error.data === "string") {
    const str = result.error.data.trim();
    const decryptedError = isProbablyBase64(str)
      ? decrypt(str)
      : (() => {
        try {
          return JSON.parse(str);
        } catch {
          return str;
        }
      })();

    devLog("🔓 Decrypted error :", decryptedError);
    result.error.data = decryptedError;
  }

  // 🔁 Handle 401
  if (result.error?.status === 401) {
    devLog("⚠️ 401 detected for :", url);

    if (mutex.isLocked()) {
      devLog("⏳ Waiting for ongoing refresh...");
      await mutex.waitForUnlock();
    } else {
      const release = await mutex.acquire();
      try {
        devLog("🔄 Refreshing token...");

        let mobile = Platform.OS === "web" ? await getMobileNumber() : await SecureStore.getItemAsync("mobile_no") || '';
        //NOSONAR
        // eslint-disable-next-line sonarjs/prefer-string-replace-all
        mobile = (mobile ?? "")?.replace(/^"|"$/g, "").trim();
        let accessToken = Platform.OS === "web" ? await getAccessToken() : await SecureStore.getItemAsync("access_token") || AppConstant.AccessToken;
        if (!mobile) throw new Error("No mobile for refresh");

        devLog("📱 Mobile used for refresh :", mobile);

        const encrypted = encrypt(JSON.stringify({ mobile_no: mobile, accessToken: JSON.parse(accessToken) }));
        devLog("🔐 Refresh payload :", encrypted.slice(0, 100));

        const refreshResult = await rawBaseQuery(
          {
            url: ApiConstant.REFRESH_TOKEN,
            method: "POST",
            credentials: 'include',
            body: { data: encrypted },
          },
          api,
          extra
        );

        devLog("🔄 Refresh response (raw) :", refreshResult.data);

        let refreshData:any = refreshResult.data;
        if (typeof refreshData === "string") {
          refreshData = decrypt(refreshData);
        }

        devLog("🔓 Refresh response (decrypted) :", refreshData);

        if (refreshData?.success && refreshData?.token) {
          if (Platform.OS === "web") {
            saveToken(refreshData.token);
          } else {
            await SecureStore.setItemAsync(
              "token",
              JSON.stringify(refreshData.token)
            );
          }
          devLog("✅ Token refreshed successfully");
        } else {
          throw new Error("Invalid refresh response");
        }
      } catch (e) {
        devLog("🚨 Refresh failed :", e);
        await removeToken();
        router.replace("/login");
        return result;
      } finally {
        release();
      }
    }

    devLog("🔁 Retrying original API :", url);
    result = await baseQueryWithReauth(args, api, extra);
  }
  else if (result.error?.status === 409) {
    devLog("⚠️ 409 detected for :", url);
    await removeToken();
    router.replace("/login");
    return result;
  }

  return result;
};




// Optional: store mobile at login time (recommended for simplicity)
export const saveMobileForRefresh = async (mobile: string) => {
  await SecureStore.setItemAsync("mobile_no", mobile);
};