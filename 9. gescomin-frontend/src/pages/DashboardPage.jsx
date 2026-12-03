import { useState } from "react";
import {
  getMovements,
  getProducts,
  saveMovements,
  saveProducts,
} from "../services/localStorageService.js";

/**
 * Panel principal funcional de GESCOMIN tras iniciar sesión.
 * Permite consultar inventario, agregar productos y registrar compras o ventas.
 */
export function DashboardPage({ currentUser, onLogout }) {
  const [activeTab, setActiveTab] = useState("resumen");
  const [products, setProducts] = useState(() => getProducts());
  const [movements, setMovements] = useState(() => getMovements());
  const [searchTerm, setSearchTerm] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  // Estado para nuevo producto
  const [newProduct, setNewProduct] = useState({
    codigo: "",
    nombre: "",
    categoria: "General",
    stock: 1,
    precio: 0,
  });

  // Estado para registrar compra o venta
  const [movementForm, setMovementForm] = useState({
    tipo: "COMPRA",
    productId: "",
    cantidad: 1,
  });

  const lowStockCount = products.filter((p) => p.stock <= 5).length;
  const totalUnits = products.reduce((acc, p) => acc + Number(p.stock), 0);

  const filteredProducts = products.filter(
    (p) =>
      p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.codigo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function showNotification(msg) {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(""), 3500);
  }

  function handleAddProduct(event) {
    event.preventDefault();
    if (!newProduct.codigo.trim() || !newProduct.nombre.trim()) {
      showNotification("Completa el código y el nombre del producto.");
      return;
    }

    const created = {
      id: Date.now(),
      codigo: newProduct.codigo.trim().toUpperCase(),
      nombre: newProduct.nombre.trim(),
      categoria: newProduct.categoria,
      stock: Number(newProduct.stock) || 0,
      precio: Number(newProduct.precio) || 0,
    };

    const updated = [...products, created];
    setProducts(updated);
    saveProducts(updated);
    setNewProduct({ codigo: "", nombre: "", categoria: "General", stock: 1, precio: 0 });
    showNotification(`Producto "${created.nombre}" agregado al inventario.`);
  }

  function handleRegisterMovement(event) {
    event.preventDefault();
    const targetId = Number(movementForm.productId || products[0]?.id);
    const qty = Number(movementForm.cantidad);

    const product = products.find((p) => p.id === targetId);
    if (!product || qty <= 0) {
      showNotification("Selecciona un producto y una cantidad válida.");
      return;
    }

    if (movementForm.tipo === "VENTA" && product.stock < qty) {
      showNotification(`Stock insuficiente para vender ${qty} unidades de ${product.nombre}.`);
      return;
    }

    const updatedProducts = products.map((p) => {
      if (p.id !== targetId) return p;
      const newStock =
        movementForm.tipo === "COMPRA" ? p.stock + qty : p.stock - qty;
      return { ...p, stock: newStock };
    });

    const newMove = {
      id: Date.now(),
      tipo: movementForm.tipo,
      producto: product.nombre,
      cantidad: qty,
      fecha: new Date().toISOString().slice(0, 10),
      responsable: currentUser.nombreCompleto,
    };

    const updatedMovements = [newMove, ...movements];

    setProducts(updatedProducts);
    saveProducts(updatedProducts);
    setMovements(updatedMovements);
    saveMovements(updatedMovements);
    setMovementForm((prev) => ({ ...prev, cantidad: 1 }));
    showNotification(`${movementForm.tipo} registrada correctamente.`);
  }

  return (
    <div className="dashboard-layout">
      <header className="topbar">
        <div className="topbar-left">
          <span className="topbar-brand">GESCOMIN</span>
          <span className="topbar-badge">{currentUser.rol}</span>
        </div>

        <div className="topbar-right">
          <span className="topbar-user">{currentUser.nombreCompleto}</span>
          <button type="button" className="btn-outline" onClick={onLogout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <nav className="subnav" aria-label="Módulos del sistema">
        <button
          type="button"
          className={`tab-btn ${activeTab === "resumen" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("resumen")}
        >
          Resumen
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "inventario" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("inventario")}
        >
          Inventario
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === "movimientos" ? "tab-btn--active" : ""}`}
          onClick={() => setActiveTab("movimientos")}
        >
          Compras y Ventas
        </button>
      </nav>

      <main className="dashboard-content">
        {statusMessage && (
          <div className="alert alert--success" role="status">
            {statusMessage}
          </div>
        )}

        {activeTab === "resumen" && (
          <section className="kpi-grid">
            <article className="kpi-card">
              <span className="kpi-label">Productos registrados</span>
              <strong className="kpi-value">{products.length}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Unidades en stock</span>
              <strong className="kpi-value">{totalUnits}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Alertas de bajo stock</span>
              <strong className="kpi-value kpi-value--warn">{lowStockCount}</strong>
            </article>
            <article className="kpi-card">
              <span className="kpi-label">Movimientos totales</span>
              <strong className="kpi-value">{movements.length}</strong>
            </article>
          </section>
        )}

        {activeTab === "inventario" && (
          <section className="panel-grid">
            <div className="panel-card">
              <h2 className="panel-title">Nuevo Producto</h2>
              <form className="auth-form" onSubmit={handleAddProduct}>
                <div className="form-group">
                  <label className="form-label">Código</label>
                  <input
                    className="form-input"
                    placeholder="Ej. PRD-004"
                    value={newProduct.codigo}
                    onChange={(e) => setNewProduct({ ...newProduct, codigo: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Nombre del producto</label>
                  <input
                    className="form-input"
                    placeholder="Nombre del artículo"
                    value={newProduct.nombre}
                    onChange={(e) => setNewProduct({ ...newProduct, nombre: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock inicial</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Precio unitario ($)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-input"
                    value={newProduct.precio}
                    onChange={(e) => setNewProduct({ ...newProduct, precio: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn-primary">
                  Guardar producto
                </button>
              </form>
            </div>

            <div className="panel-card">
              <div className="panel-header-row">
                <h2 className="panel-title">Catálogo e Inventario</h2>
                <input
                  type="search"
                  className="form-input search-input"
                  placeholder="Buscar por código o nombre..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Producto</th>
                      <th>Stock</th>
                      <th>Precio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((item) => (
                      <tr key={item.id}>
                        <td>{item.codigo}</td>
                        <td>{item.nombre}</td>
                        <td>
                          <span className={`badge ${item.stock <= 5 ? "badge--low" : "badge--ok"}`}>
                            {item.stock} und.
                          </span>
                        </td>
                        <td>${Number(item.precio).toLocaleString("es-CO")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {activeTab === "movimientos" && (
          <section className="panel-grid">
            <div className="panel-card">
              <h2 className="panel-title">Registrar Compra o Venta</h2>
              <form className="auth-form" onSubmit={handleRegisterMovement}>
                <div className="form-group">
                  <label className="form-label">Tipo de operación</label>
                  <select
                    className="form-input"
                    value={movementForm.tipo}
                    onChange={(e) => setMovementForm({ ...movementForm, tipo: e.target.value })}
                  >
                    <option value="COMPRA">Compra (Entrada a inventario)</option>
                    <option value="VENTA">Venta (Salida de inventario)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Producto</label>
                  <select
                    className="form-input"
                    value={movementForm.productId || products[0]?.id || ""}
                    onChange={(e) =>
                      setMovementForm({ ...movementForm, productId: e.target.value })
                    }
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.codigo} - {p.nombre} (Stock: {p.stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={movementForm.cantidad}
                    onChange={(e) =>
                      setMovementForm({ ...movementForm, cantidad: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="btn-primary">
                  Registrar {movementForm.tipo.toLowerCase()}
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h2 className="panel-title">Historial de Compras y Ventas</h2>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Responsable</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movements.map((mov) => (
                      <tr key={mov.id}>
                        <td>{mov.fecha}</td>
                        <td>
                          <span
                            className={`badge ${
                              mov.tipo === "COMPRA" ? "badge--ok" : "badge--sale"
                            }`}
                          >
                            {mov.tipo}
                          </span>
                        </td>
                        <td>{mov.producto}</td>
                        <td>{mov.cantidad}</td>
                        <td>{mov.responsable}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
