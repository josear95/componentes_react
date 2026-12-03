import { useEffect, useState } from "react";
import { AuthPage } from "./pages/AuthPage.jsx";
import { DashboardPage } from "./pages/DashboardPage.jsx";
import {
  clearActiveSession,
  getActiveSession,
  initializeAppData,
} from "./services/localStorageService.js";

/**
 * Componente raíz de GESCOMIN Front-End.
 */
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getActiveSession());

  useEffect(() => {
    initializeAppData();
  }, []);

  function handleLogout() {
    clearActiveSession();
    setCurrentUser(null);
  }

  if (!currentUser) {
    return <AuthPage onAuthenticated={setCurrentUser} />;
  }

  return <DashboardPage currentUser={currentUser} onLogout={handleLogout} />;
}
