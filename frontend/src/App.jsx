
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import CountryAdminDashboard from "./pages/CountryAdminDashboard";

function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route
                element={
                    <ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />
                }
            >
                <Route
                    path="/admin/super-admin"
                    element={<SuperAdminDashboard />}
                />
            </Route>

            <Route
                element={
                    <ProtectedRoute allowedRoles={["COUNTRY_ADMIN"]} />
                }
            >
                <Route
                    path="/admin/country-admin"
                    element={<CountryAdminDashboard />}
                />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
    );
}

export default App;
