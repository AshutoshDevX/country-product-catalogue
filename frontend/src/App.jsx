
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import PublicCatalogue from "./pages/PublicCatalogue";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import CountryAdminDashboard from "./pages/CountryAdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
    return (
        <Routes>
            <Route path="/" element={<PublicCatalogue />} />

            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute allowedRoles={["SUPER_ADMIN"]} />}>
                <Route
                    path="/admin/super-admin"
                    element={<SuperAdminDashboard />}
                />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["COUNTRY_ADMIN"]} />}>
                <Route
                    path="/admin/country-admin"
                    element={<CountryAdminDashboard />}
                />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
