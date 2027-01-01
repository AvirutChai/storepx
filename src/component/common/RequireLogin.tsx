import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getToken } from "../../api/auth";

/** ยังไม่เข้าสู่ระบบ ให้กลับไปหน้าเข้าสู่ระบบ */
export default function RequireLogin({ children }: { children: ReactNode }) {
  return getToken() ? children : <Navigate to="/LoginPage" replace />;
}
