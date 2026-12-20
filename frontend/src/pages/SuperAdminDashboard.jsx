
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../layouts/AdminLayout";

function SuperAdminDashboard() {
    const { user } = useAuth();

    const [products, setProducts] = useState([]);
    const [requests, setRequests] = useState([]);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const [loading, setLoading] = useState(true);
    const [requestLoading, setRequestLoading] = useState(true);
    const [creating, setCreating] = useState(false);

    const [error, setError] = useState("");
    const [requestError, setRequestError] = useState("");

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products/");
            setProducts(response.data);
        } catch (err) {
            console.error("Products error:", err);
            setError(
                err.response?.data?.detail || "Unable to fetch products."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            setRequestLoading(true);
            setRequestError("");

            const response = await api.get("/approvals/requests/all/");
            setRequests(response.data);
        } catch (err) {
            console.error("Approval requests error:", err);
            setRequestError(
                err.response?.data?.detail ||
                "Unable to fetch approval requests."
            );
        } finally {
            setRequestLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchRequests();
    }, []);

    const stats = useMemo(() => ({
        totalProducts: products.length,
        activeProducts: products.filter(
            (product) => product.is_active
        ).length,
        inactiveProducts: products.filter(
            (product) => !product.is_active
        ).length,
        pendingRequests: requests.filter(
            (request) => request.status === "PENDING"
        ).length,
    }), [products, requests]);

    const handleCreateProduct = async (e) => {
        e.preventDefault();
        setError("");

        try {
            setCreating(true);

            await api.post("/products/", {
                name: name.trim(),
                description: description.trim(),
                is_active: false,
            });

            setName("");
            setDescription("");

            await fetchProducts();
            alert("Product created successfully!");
        } catch (err) {
            console.error("Create product error:", err);
            setError(
                JSON.stringify(
                    err.response?.data || "Unable to create product."
                )
            );
        } finally {
            setCreating(false);
        }
    };

    const handleToggleStatus = async (product) => {
        try {
            await api.patch(`/products/${product.id}/`, {
                is_active: !product.is_active,
            });

            await fetchProducts();
        } catch (err) {
            console.error("Update product error:", err);
            setError("Unable to update product status.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) {
            return;
        }

        try {
            await api.delete(`/products/${id}/`);

            await fetchProducts();
            await fetchRequests();

            alert("Product deleted successfully!");
        } catch (err) {
            console.error("Delete product error:", err);
            setError("Unable to delete product.");
        }
    };

    const handleReview = async (requestId, action) => {
        let rejection_reason = "";

        if (action === "REJECT") {
            rejection_reason = window.prompt(
                "Please enter the rejection reason:"
            );

            if (rejection_reason === null) return;

            if (!rejection_reason.trim()) {
                alert("Rejection reason is required.");
                return;
            }
        }

        try {
            await api.post(
                `/approvals/requests/${requestId}/review/`,
                {
                    action,
                    rejection_reason,
                }
            );

            alert(
                `Request ${action === "APPROVE" ? "approved" : "rejected"} successfully!`
            );

            await fetchRequests();
            await fetchProducts();
        } catch (err) {
            console.error("Review error:", err);
            alert(
                err.response?.data?.detail ||
                JSON.stringify(err.response?.data) ||
                "Unable to review request."
            );
        }
    };

    const getStatusClass = (status) => {
        return `status-badge status-${status?.toLowerCase()}`;
    };

    return (
        <AdminLayout>
            <div>
                {/* Dashboard Heading */}
                <div className="dashboard-heading">
                    <h1 className="dashboard-title">
                        Dashboard Overview
                    </h1>
                    <p className="dashboard-subtitle">
                        Welcome back, {user?.email}. Here's what's happening
                        with your product catalogue.
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <span>Total Products</span>
                        <h2>{stats.totalProducts}</h2>
                        <p>Products in global catalogue</p>
                    </div>

                    <div className="stat-card">
                        <span>Active Products</span>
                        <h2>{stats.activeProducts}</h2>
                        <p>Globally active products</p>
                    </div>

                    <div className="stat-card">
                        <span>Inactive Products</span>
                        <h2>{stats.inactiveProducts}</h2>
                        <p>Currently inactive products</p>
                    </div>

                    <div className="stat-card">
                        <span>Pending Requests</span>
                        <h2>{stats.pendingRequests}</h2>
                        <p>Requests awaiting your review</p>
                    </div>
                </div>

                {/* Create Product */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Add New Product</h2>
                            <p className="section-description">
                                Create a product in the global catalogue.
                            </p>
                        </div>
                    </div>

                    <form
                        className="dashboard-form product-form"
                        onSubmit={handleCreateProduct}
                    >
                        <input
                            type="text"
                            placeholder="Enter product name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <textarea
                            placeholder="Enter product description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows="2"
                        />

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={creating}
                        >
                            {creating ? "Creating..." : "+ Add Product"}
                        </button>
                    </form>

                    {error && (
                        <p className="error-message">{error}</p>
                    )}
                </section>

                {/* Global Products */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Global Product Management</h2>
                            <p className="section-description">
                                Manage products available across all countries.
                            </p>
                        </div>

                        <span className="count-label">
                            {products.length} Products
                        </span>
                    </div>

                    {loading ? (
                        <p className="empty-message">Loading products...</p>
                    ) : products.length === 0 ? (
                        <p className="empty-message">
                            No products found. Add your first product above.
                        </p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Product Name</th>
                                        <th>Description</th>
                                        <th>Global Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => (
                                        <tr key={product.id}>
                                            <td>#{product.id}</td>

                                            <td>
                                                <strong>{product.name}</strong>
                                            </td>

                                            <td>
                                                {product.description || "-"}
                                            </td>

                                            <td>
                                                <span className={getStatusClass(
                                                    product.is_active
                                                        ? "ACTIVE"
                                                        : "INACTIVE"
                                                )}>
                                                    {product.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="action-buttons">
                                                    <button
                                                        className="secondary-button"
                                                        onClick={() =>
                                                            handleToggleStatus(product)
                                                        }
                                                    >
                                                        {product.is_active
                                                            ? "Deactivate"
                                                            : "Activate"}
                                                    </button>

                                                    <button
                                                        className="danger-button"
                                                        onClick={() =>
                                                            handleDelete(product.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Approval Management */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Approval Management</h2>
                            <p className="section-description">
                                Review product availability and pack-size requests
                                submitted by Country Admins.
                            </p>
                        </div>

                        <span className="count-label">
                            {stats.pendingRequests} Pending
                        </span>
                    </div>

                    {requestLoading ? (
                        <p className="empty-message">
                            Loading approval requests...
                        </p>
                    ) : requestError ? (
                        <p className="error-message">{requestError}</p>
                    ) : requests.length === 0 ? (
                        <p className="empty-message">
                            No approval requests found.
                        </p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Product</th>
                                        <th>Country</th>
                                        <th>Request Type</th>
                                        <th>Availability</th>
                                        <th>Pack Sizes</th>
                                        <th>Requested By</th>
                                        <th>Status</th>
                                        <th>Reviewed By</th>
                                        <th>Rejection Reason</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request.id}>
                                            <td>#{request.id}</td>

                                            <td>
                                                <strong>
                                                    {request.product_name || "-"}
                                                </strong>
                                            </td>

                                            <td>
                                                {request.country_name || "-"}
                                            </td>

                                            <td>
                                                {request.request_type?.replaceAll(
                                                    "_",
                                                    " "
                                                )}
                                            </td>

                                            <td>
                                                {request.requested_is_available === null
                                                    ? "-"
                                                    : request.requested_is_available
                                                        ? "Available"
                                                        : "Unavailable"}
                                            </td>

                                            <td>
                                                {request.requested_pack_sizes?.join(", ") || "-"}
                                            </td>

                                            <td>
                                                {request.created_by_email || "-"}
                                            </td>

                                            <td>
                                                <span className={getStatusClass(
                                                    request.status
                                                )}>
                                                    {request.status}
                                                </span>
                                            </td>

                                            <td>
                                                {request.reviewed_by_email || "-"}
                                            </td>

                                            <td>
                                                {request.rejection_reason || "-"}
                                            </td>

                                            <td>
                                                {request.status === "PENDING" ? (
                                                    <div className="action-buttons">
                                                        <button
                                                            className="approve-button"
                                                            onClick={() =>
                                                                handleReview(
                                                                    request.id,
                                                                    "APPROVE"
                                                                )
                                                            }
                                                        >
                                                            Approve
                                                        </button>

                                                        <button
                                                            className="danger-button"
                                                            onClick={() =>
                                                                handleReview(
                                                                    request.id,
                                                                    "REJECT"
                                                                )
                                                            }
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="reviewed-label">
                                                        Reviewed
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </AdminLayout>
    );
}

export default SuperAdminDashboard;
