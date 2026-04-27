/* WEB STORAGE (localStorage) */

const TOKEN_KEY = "token";
const ACCESS_TOKEN = "access_token";
const NAME_KEY = "name";
const ATTENDANCE_KEY = "attendance";
const PDSE_CODE = "pdseCode";
const USERNAME_KEY = "username";
const USER_ROLE = "userRole";
const USER_CODE = "userCode";

export const saveToken = async (token: string) => {
  localStorage.setItem(TOKEN_KEY, token);
};
export const saveAccessToken = async (token: string) => {
  localStorage.setItem(ACCESS_TOKEN, token);
};
export const getToken = async () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const getAccessToken = async () => {
  return localStorage.getItem(ACCESS_TOKEN);
}

export const saveRole = async (role: string) => {
  localStorage.setItem(USER_ROLE, role);
};

export const getRole = async () => {
  return localStorage.getItem(USER_ROLE);
};

export const saveName = async (name: string) => {
  localStorage.setItem(NAME_KEY, name);
};

export const getName = async () => {
  return localStorage.getItem(NAME_KEY);
};

export const saveUsername = async (username: string) => {
  localStorage.setItem(USERNAME_KEY, username);
};

export const getUsername = async () => {
  return localStorage.getItem(USERNAME_KEY);
};

export const saveUserAttendance = async (attendance: string) => {
  localStorage.setItem(ATTENDANCE_KEY, attendance);
};

export const getUserAttendance = async () => {
  return localStorage.getItem(ATTENDANCE_KEY);
};

export const savePdseCode = async (code: string) => {
  localStorage.setItem(PDSE_CODE, code);
};

export const getPdseCode = async () => {
  return localStorage.getItem(PDSE_CODE);
};

export const saveMobileNumber = async (mobile: string) => {
  localStorage.setItem("mobile_no", mobile);
};

export const getMobileNumber = async () => {
  return localStorage.getItem("mobile_no");
};

export const saveHgpdCode = async (code: string) => {
  localStorage.setItem("hgpdPdCode", code);
};

export const getHgpdCode = async () => {
  return localStorage.getItem("hgpdPdCode");
};

export const removeToken = async () => {
  localStorage.clear();
};
export const removeAccessToken = async () => {
  localStorage.removeItem(ACCESS_TOKEN);
}

export const getActiveCheckinCustomer = async (
  pdseCode: string | number,
  date: string
): Promise<string | null> => {
  return null;
};

export const saveUserCode = async (code: string) => {
  localStorage.setItem(USER_CODE, code);
}

export const getUserCode = async () => {
  return localStorage.getItem(USER_CODE);
}