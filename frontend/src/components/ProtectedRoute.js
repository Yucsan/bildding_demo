import { useContext } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles }) => {
  const { auth } = useContext(AuthContext);
  const location = useLocation();

  if (!auth.token) {
    const params = new URLSearchParams(location.search);
    const role = params.get("role");

    // Solo guarda la ruta si no es el home
    if (location.pathname !== "/") {
      sessionStorage.setItem(
        "postLoginRedirect",
        location.pathname + location.search
      );
    }

    // Redirige al home con ?login=true&role=...
    const loginRedirect = `/?login=true${role ? `&role=${role}` : ""}`;
    return <Navigate to={loginRedirect} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(auth.user?.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
