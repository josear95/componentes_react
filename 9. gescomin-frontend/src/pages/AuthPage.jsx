import { useState } from "react";
import { AuthLayout } from "../components/auth/AuthLayout.jsx";
import { LoginForm } from "../components/auth/LoginForm.jsx";
import { RegisterForm } from "../components/auth/RegisterForm.jsx";

/**
 * Vista integradora que alterna entre inicio de sesión y registro.
 */
export function AuthPage({ onAuthenticated }) {
  const [view, setView] = useState("login");

  const isLogin = view === "login";

  return (
    <AuthLayout
      title={isLogin ? "Iniciar sesión" : "Registro de usuario"}
      subtitle={
        isLogin
          ? "Ingresa tus credenciales para acceder a GESCOMIN."
          : "Completa los datos para crear tu usuario."
      }
    >
      {isLogin ? (
        <LoginForm
          onLoginSuccess={onAuthenticated}
          onGoToRegister={() => setView("register")}
        />
      ) : (
        <RegisterForm
          onRegisterSuccess={onAuthenticated}
          onGoToLogin={() => setView("login")}
        />
      )}
    </AuthLayout>
  );
}
