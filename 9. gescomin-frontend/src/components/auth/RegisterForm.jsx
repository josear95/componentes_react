import { useState } from "react";
import { registerNewUser } from "../../services/localStorageService.js";

const INITIAL_STATE = {
  nombreCompleto: "",
  correo: "",
  rol: "VENTAS",
  contrasena: "",
  confirmarContrasena: "",
};

/**
 * Formulario funcional de registro de nuevos usuarios en GESCOMIN.
 */
export function RegisterForm({ onRegisterSuccess, onGoToLogin }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    if (error) setError("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nombre = formData.nombreCompleto.trim();
    const correo = formData.correo.trim();

    if (nombre.length < 3) {
      setError("Ingresa tu nombre completo (mínimo 3 caracteres).");
      return;
    }

    if (!correo.includes("@")) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (formData.contrasena.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (formData.contrasena !== formData.confirmarContrasena) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    try {
      const session = registerNewUser({
        nombreCompleto: nombre,
        correo,
        contrasena: formData.contrasena,
        rol: formData.rol,
      });
      setFormData(INITIAL_STATE);
      onRegisterSuccess(session);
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
        <label htmlFor="reg-name" className="form-label">
          Nombre completo
        </label>
        <input
          id="reg-name"
          name="nombreCompleto"
          type="text"
          className="form-input"
          placeholder="Ej. Laura Gómez"
          value={formData.nombreCompleto}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-email" className="form-label">
          Correo electrónico
        </label>
        <input
          id="reg-email"
          name="correo"
          type="email"
          className="form-input"
          placeholder="usuario@gescomin.com"
          value={formData.correo}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-role" className="form-label">
          Área / Rol
        </label>
        <select
          id="reg-role"
          name="rol"
          className="form-input"
          value={formData.rol}
          onChange={handleChange}
        >
          <option value="VENTAS">Ventas</option>
          <option value="COMPRAS">Compras</option>
          <option value="INVENTARIO">Inventario</option>
          <option value="ADMIN">Administrador</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="reg-password" className="form-label">
          Contraseña
        </label>
        <input
          id="reg-password"
          name="contrasena"
          type="password"
          className="form-input"
          placeholder="Mínimo 6 caracteres"
          value={formData.contrasena}
          onChange={handleChange}
        />
      </div>

      <div className="form-group">
        <label htmlFor="reg-confirm" className="form-label">
          Confirmar contraseña
        </label>
        <input
          id="reg-confirm"
          name="confirmarContrasena"
          type="password"
          className="form-input"
          placeholder="Repite tu contraseña"
          value={formData.confirmarContrasena}
          onChange={handleChange}
        />
      </div>

      <button type="submit" className="btn-primary">
        Crear cuenta e ingresar
      </button>

      <p className="auth-switch">
        ¿Ya tienes una cuenta?{" "}
        <button type="button" className="link-btn" onClick={onGoToLogin}>
          Iniciar sesión
        </button>
      </p>
    </form>
  );
}
