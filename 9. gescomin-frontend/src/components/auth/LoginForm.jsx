import { useState } from "react";
import { authenticateUser } from "../../services/localStorageService.js";

const INITIAL_STATE = {
  correo: "",
  contrasena: "",
};

/**
 * Formulario funcional de inicio de sesión.
 */
export function LoginForm({ onLoginSuccess, onGoToRegister }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    if (error) setError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!formData.correo.trim() || !formData.contrasena) {
      setError("Completa tu correo electrónico y contraseña.");
      return;
    }

    try {
      const session = authenticateUser(formData);
      setFormData(INITIAL_STATE);
      onLoginSuccess(session);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="login-email" className="form-label">
          Correo electrónico
        </label>
        <input
          id="login-email"
          name="correo"
          type="email"
          className="form-input"
          placeholder="admin@gescomin.com"
          value={formData.correo}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="login-password" className="form-label">
          Contraseña
        </label>
        <div className="password-field">
          <input
            id="login-password"
            name="contrasena"
            type={showPassword ? "text" : "password"}
            className="form-input"
            placeholder="Ingresa tu contraseña"
            value={formData.contrasena}
            onChange={handleChange}
          />
          <button
            type="button"
            className="toggle-password-btn"
            onClick={() => setShowPassword((prev) => !prev)}
          >
            {showPassword ? "Ocultar" : "Ver"}
          </button>
        </div>
      </div>

      <button type="submit" className="btn-primary">
        Iniciar sesión
      </button>

      <div className="demo-hint">
        Usuario demo: <strong>admin@gescomin.com</strong> / <strong>Admin1234</strong>
      </div>

      <p className="auth-switch">
        ¿No tienes cuenta?{" "}
        <button type="button" className="link-btn" onClick={onGoToRegister}>
          Crear cuenta nueva
        </button>
      </p>
    </form>
  );
}
