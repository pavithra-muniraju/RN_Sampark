// authFetch.web.ts
import { ApiConstant } from '@/services/apiEndPoints';
import { getMobileNumber, getToken, getUserCode, removeToken, saveToken } from '@/services/authStorage.web';
import { decryptApiResponse, encrypt } from '@/services/EncryptionHelper';
import { showError } from '@/utils/toast';
import { Mutex } from 'async-mutex';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { getAccessToken } from '../authStorage.native';

const mutex = new Mutex();
const API_BASE_URL = Constants.expoConfig?.extra?.API_BASE_URL ?? '';

export async function fetchWithReauth(
  url: string,
  options: RequestInit = {},
  retry = 0
): Promise<Response> {
  let token = await getToken();
  //NOSONAR
  // eslint-disable-next-line sonarjs/prefer-string-replace-all
  token = (token ?? "").replace(/(^"|"$)/g, '').trim();

  const headers = new Headers(options.headers);
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  // IMPORTANT: Do NOT set Content-Type → browser handles multipart

  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;

  let response = await fetch(fullUrl, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && retry < 1) {
    if (mutex.isLocked()) {
      await mutex.waitForUnlock();
      return fetchWithReauth(url, options, retry + 1);
    }

    const release = await mutex.acquire();
    try {
      console.log('[Reauth] 401 → refreshing token');

      const userCode = await getUserCode() ?? '';
      let mobile = (await getMobileNumber()) ?? "";
      //NOSONAR
      // eslint-disable-next-line sonarjs/prefer-string-replace-all
      mobile = mobile.replace(/(^"|"$)/g, "").trim();

      if (!userCode) throw new Error("No user code for refresh");

      let accessToken = (await getAccessToken()) ?? "";
      //NOSONAR
      // eslint-disable-next-line sonarjs/prefer-string-replace-all
      accessToken = accessToken.replace(/(^"|"$)/g, "").trim();

      const payload = { mobile_no: mobile, accessToken };
      const encryptedPayload = encrypt(JSON.stringify(payload));

      const refreshRes = await fetch(`${API_BASE_URL}${ApiConstant.REFRESH_TOKEN}`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: encryptedPayload }),
      });

      if (!refreshRes.ok) throw new Error('Refresh request failed');

      const refreshText = await refreshRes.text();
      const refreshData = decryptApiResponse(refreshText);

      if (refreshData?.success && refreshData?.token) {
        await saveToken(refreshData.token);
        console.log('[Reauth] Token refreshed');
      } else {
        throw new Error('Invalid refresh response');
      }

      // Retry original request
      return fetchWithReauth(url, options, retry + 1);
    } catch (err) {
      console.error('[Reauth] Failed:', err);
      await removeToken();
      showError({ message: 'Session expired. Redirecting to login...' });
      router.replace('/login');
      throw err;
    } finally {
      release();
    }
  }
  else if (response.status === 409) {
    console.log('[Reauth] 409 → conflict detected');;
    await removeToken();
    router.replace("/login");
    return response;
  }

  return response;
}