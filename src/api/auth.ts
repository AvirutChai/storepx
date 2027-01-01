// เก็บใน sessionStorage: รีเฟรชแล้วยังอยู่ ปิดแท็บแล้วต้องเข้าสู่ระบบใหม่
const TOKEN_KEY = "storepx_token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);
