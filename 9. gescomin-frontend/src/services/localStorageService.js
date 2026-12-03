/**
 * Servicio de almacenamiento local en el navegador para que el front-end
 * de GESCOMIN funcione de manera autónoma sin depender de un servidor.
 */

const USERS_KEY = "gescomin_fe_users";
const ACTIVE_SESSION_KEY = "gescomin_fe_active_session";
const PRODUCTS_KEY = "gescomin_fe_products";
const MOVEMENTS_KEY = "gescomin_fe_movements";

const DEFAULT_ADMIN = {
  id: 1,
  nombreCompleto: "Administrador GESCOMIN",
  correo: "admin@gescomin.com",
  contrasena: "Admin1234",
  rol: "ADMIN",
};

const INITIAL_PRODUCTS = [
  { id: 101, codigo: "PRD-001", nombre: "Teclado Mecánico USB", categoria: "Periféricos", stock: 18, precio: 145000 },
  { id: 102, codigo: "PRD-002", nombre: "Monitor LED 24 Pulgadas", categoria: "Pantallas", stock: 7, precio: 620000 },
  { id: 103, codigo: "PRD-003", nombre: "Mouse Inalámbrico Ergonómico", categoria: "Periféricos", stock: 4, precio: 68000 },
];

const INITIAL_MOVEMENTS = [
  { id: 1, tipo: "COMPRA", producto: "Teclado Mecánico USB", cantidad: 10, fecha: "2026-12-01", responsable: "Administrador GESCOMIN" },
  { id: 2, tipo: "VENTA", producto: "Monitor LED 24 Pulgadas", cantidad: 2, fecha: "2026-12-02", responsable: "Administrador GESCOMIN" },
];

/**
 * Inicializa datos base si es la primera vez que se abre la aplicación.
 */
export function initializeAppData() {
  if (!localStorage.getItem(USERS_KEY)) {
    localStorage.setItem(USERS_KEY, JSON.stringify([DEFAULT_ADMIN]));
  }
  if (!localStorage.getItem(PRODUCTS_KEY)) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(MOVEMENTS_KEY)) {
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(INITIAL_MOVEMENTS));
  }
}

export function getUsers() {
  initializeAppData();
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

export function registerNewUser({ nombreCompleto, correo, contrasena, rol = "VENTAS" }) {
  const users = getUsers();
  const normalizedEmail = correo.trim().toLowerCase();

  if (users.some((u) => u.correo === normalizedEmail)) {
    throw new Error("Ya existe una cuenta registrada con este correo electrónico.");
  }

  const newUser = {
    id: Date.now(),
    nombreCompleto: nombreCompleto.trim(),
    correo: normalizedEmail,
    contrasena,
    rol,
  };

  localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));

  const sessionData = sanitizeUser(newUser);
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionData));
  return sessionData;
}

export function authenticateUser({ correo, contrasena }) {
  const users = getUsers();
  const normalizedEmail = correo.trim().toLowerCase();

  const found = users.find(
    (u) => u.correo === normalizedEmail && u.contrasena === contrasena
  );

  if (!found) {
    throw new Error("Correo o contraseña incorrectos.");
  }

  const sessionData = sanitizeUser(found);
  localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(sessionData));
  return sessionData;
}

export function getActiveSession() {
  const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearActiveSession() {
  localStorage.removeItem(ACTIVE_SESSION_KEY);
}

export function getProducts() {
  initializeAppData();
  return JSON.parse(localStorage.getItem(PRODUCTS_KEY) || "[]");
}

export function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export function getMovements() {
  initializeAppData();
  return JSON.parse(localStorage.getItem(MOVEMENTS_KEY) || "[]");
}

export function saveMovements(movements) {
  localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements));
}

function sanitizeUser(user) {
  return {
    id: user.id,
    nombreCompleto: user.nombreCompleto,
    correo: user.correo,
    rol: user.rol,
  };
}
