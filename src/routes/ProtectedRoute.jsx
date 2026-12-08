import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { clearToken, getToken } from "../utils/auth";
import { getMe } from "../services/auth.api";

export default function ProtectedRoute({ children, requiredRole }) {
  const [isValid, setIsValid] = useState(null);
  const token = getToken();

  useEffect(() => {
    if (!token) return;

    // Verify token is valid
    getMe()
      .then((response) => {
        setIsValid(!requiredRole || response.data.role === requiredRole);
      })
      .catch(() => {
        clearToken();
        setIsValid(false);
      });
  }, [token, requiredRole]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isValid === null) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (!isValid) {
    return <Navigate to={requiredRole === "admin" ? "/student" : "/login"} replace />;
  }

  return children;
}
