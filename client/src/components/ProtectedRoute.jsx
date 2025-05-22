import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const roleRedirect = {
    admin: "/admin",
    "marshal leader": "/marshalleader",
    "warden leader":"/wardenleader",
    "marshal": "/marshal",
    "warden":"/warden"
  }
  console.log(role);

  const [redirectPath, setRedirectPath] = useState(null);

  useEffect(()=>{
    if(!token){
      setRedirectPath("/login");
    } else if (!allowedRoles.includes(role)){
      alert("You are not authorized to access this route. Redirecting ...")
      const targetPath = roleRedirect[role] || "/login";
      setRedirectPath(targetPath);
    }
  }, [token, role, allowedRoles]);

  if (redirectPath) return <Navigate to={redirectPath} replace />;
  
  return children;
};

export default ProtectedRoute;
