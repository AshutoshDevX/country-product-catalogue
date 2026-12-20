
import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../layouts/AdminLayout";

const PACK_SIZES = [
    "200 g",
    "450 g",
    "1 kg",
    "25 kg",
    "50 kg",
];

function CountryAdminDashboard() {
    const { user } = useAuth();

    const [products, setProducts] = useState([]);
    const [requests, setRequests] = useState([]);

    const [loading, setLoading] = useState(true);
    const [requestLoading, setRequestLoading] = useState(true);

    const [error, setError] = useState("");
    const [requestError, setRequestError] = useState("");

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [requestType, setRequestType] = useState("ACTIVATE");
    const [selectedPackSizes, setSelectedPackSizes] = useState([]);

    const [submitting, setSubmitting] = useState(false);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products/my-country/");
            setProducts(response.data);
        } catch (err) {
            console.error("Country products error:", err);
            setError(
                err.response?.data?.detail ||
                "Unable to fetch country products."
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            setRequestLoading(true);
            setRequestError("");

            const response = await api.get("/approvals/requests/mine/");
            setRequests(response.data);
        } catch (err) {
            console.error("My requests error:", err);
            setRequestError(
                err.response?.data?.detail ||
                "Unable to fetch your approval requests."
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
        total: products.length,
        available: products.filter(
            (product) => product.is_available
        ).length,
        unavailable: products.filter(
            (product) => !product.is_available
        ).length,
        pending: requests.filter(
            (request) => request.status === "PENDING"
        ).length,
    }), [products, requests]);

    const hasPendingRequest = (productId) => {
        return requests.some(
            (request) =>
                request.country_product === productId &&
                request.status === "PENDING"
        );
    };

    const openRequestForm = (product, type) => {
        setSelectedProduct(product);
        setRequestType(type);

        const currentPackSizes = product.pack_sizes || [];

        if (type === "CHANGE_PACK_SIZES") {
            setSelectedPackSizes(currentPackSizes);
        } else if (type === "DEACTIVATE") {
            setSelectedPackSizes(currentPackSizes);
        } else {
            setSelectedPackSizes([]);
        }

        setError("");
    };

    const closeRequestForm = () => {
        setSelectedProduct(null);
        setSelectedPackSizes([]);
        setRequestType("ACTIVATE");
    };

    const togglePackSize = (packSize) => {
        setSelectedPackSizes((previous) =>
            previous.includes(packSize)
                ? previous.filter((item) => item !== packSize)
                : [...previous, packSize]
        );
    };

    const handleSubmitRequest = async (e) => {
        e.preventDefault();

        if (!selectedProduct) return;

        if (
            requestType !== "DEACTIVATE" &&
            selectedPackSizes.length === 0
        ) {
            setError("Please select at least one pack size.");
            return;
        }

        const payload = {
            country_product: selectedProduct.id,
            request_type: requestType,
        };

        if (requestType === "ACTIVATE") {
            payload.requested_is_available = true;
            payload.requested_pack_sizes = selectedPackSizes;
        }

        if (requestType === "DEACTIVATE") {
            payload.requested_is_available = false;
        }

        if (requestType === "CHANGE_PACK_SIZES") {
            payload.requested_pack_sizes = selectedPackSizes;
        }

        try {
            setSubmitting(true);
            setError("");

            await api.post("/approvals/requests/", payload);

            alert("Your request has been submitted successfully!");

            closeRequestForm();

            await fetchRequests();
        } catch (err) {
            console.error("Submit request error:", err);

            setError(
                typeof err.response?.data === "string"
                    ? err.response.data
                    : JSON.stringify(
                        err.response?.data ||
                        "Unable to submit your request."
                    )
            );
        } finally {
            setSubmitting(false);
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
                        Country Dashboard
                    </h1>

                    <p className="dashboard-subtitle">
                        Manage product availability and pack-size requests
                        for {user?.country_name || "your assigned country"}.
                    </p>
                </div>

                {/* Summary Cards */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <span>Total Products</span>
                        <h2>{stats.total}</h2>
                        <p>Products in the global catalogue</p>
                    </div>

                    <div className="stat-card">
                        <span>Available Products</span>
                        <h2>{stats.available}</h2>
                        <p>Approved for your country</p>
                    </div>

                    <div className="stat-card">
                        <span>Unavailable Products</span>
                        <h2>{stats.unavailable}</h2>
                        <p>Not currently available</p>
                    </div>

                    <div className="stat-card">
                        <span>Pending Requests</span>
                        <h2>{stats.pending}</h2>
                        <p>Awaiting Super Admin review</p>
                    </div>
                </div>

                {/* Country Products */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>Country Product Catalogue</h2>
                            <p className="section-description">
                                View global products and manage your country's
                                availability through approval requests.
                            </p>
                        </div>

                        <span className="count-label">
                            {products.length} Products
                        </span>
                    </div>

                    {loading ? (
                        <p className="empty-message">
                            Loading products...
                        </p>
                    ) : error && !selectedProduct ? (
                        <p className="error-message">{error}</p>
                    ) : products.length === 0 ? (
                        <p className="empty-message">
                            No products found.
                        </p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Product</th>
                                        <th>Description</th>
                                        <th>Availability</th>
                                        <th>Approved Pack Sizes</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {products.map((product) => {
                                        const pending = hasPendingRequest(
                                            product.id
                                        );

                                        return (
                                            <tr key={product.id}>
                                                <td>#{product.id}</td>

                                                <td>
                                                    <strong>
                                                        {product.product_name}
                                                    </strong>
                                                </td>

                                                <td>
                                                    {product.product_description || "-"}
                                                </td>

                                                <td>
                                                    <span className={getStatusClass(
                                                        product.is_available
                                                            ? "ACTIVE"
                                                            : "INACTIVE"
                                                    )}>
                                                        {product.is_available
                                                            ? "Available"
                                                            : "Unavailable"}
                                                    </span>
                                                </td>

                                                <td>
                                                    {product.pack_sizes?.join(", ") || "-"}
                                                </td>

                                                <td>
                                                    {pending ? (
                                                        <span className="status-badge status-pending">
                                                            Request Pending
                                                        </span>
                                                    ) : (
                                                        <div className="action-buttons">
                                                            {!product.is_available ? (
                                                                <button
                                                                    className="primary-button"
                                                                    onClick={() =>
                                                                        openRequestForm(
                                                                            product,
                                                                            "ACTIVATE"
                                                                        )
                                                                    }
                                                                >
                                                                    Request Activation
                                                                </button>
                                                            ) : (
                                                                <>
                                                                    <button
                                                                        className="secondary-button"
                                                                        onClick={() =>
                                                                            openRequestForm(
                                                                                product,
                                                                                "CHANGE_PACK_SIZES"
                                                                            )
                                                                        }
                                                                    >
                                                                        Change Packs
                                                                    </button>

                                                                    <button
                                                                        className="danger-button"
                                                                        onClick={() =>
                                                                            openRequestForm(
                                                                                product,
                                                                                "DEACTIVATE"
                                                                            )
                                                                        }
                                                                    >
                                                                        Deactivate
                                                                    </button>
                                                                </>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>

                {/* Request Form */}
                {selectedProduct && (
                    <section className="dashboard-section request-form-section">
                        <div className="section-heading">
                            <div>
                                <h2>
                                    {requestType.replaceAll("_", " ")} Request
                                </h2>

                                <p className="section-description">
                                    Product: {selectedProduct.product_name}
                                </p>
                            </div>

                            <button
                                className="secondary-button"
                                type="button"
                                onClick={closeRequestForm}
                            >
                                Cancel
                            </button>
                        </div>

                        <form onSubmit={handleSubmitRequest}>
                            {requestType !== "DEACTIVATE" && (
                                <>
                                    <p className="form-label">
                                        Select Pack Sizes
                                    </p>

                                    <div className="pack-size-grid">
                                        {PACK_SIZES.map((packSize) => (
                                            <label
                                                className="pack-size-option"
                                                key={packSize}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedPackSizes.includes(
                                                        packSize
                                                    )}
                                                    onChange={() =>
                                                        togglePackSize(packSize)
                                                    }
                                                />

                                                <span>{packSize}</span>
                                            </label>
                                        ))}
                                    </div>
                                </>
                            )}

                            {requestType === "DEACTIVATE" && (
                                <p className="section-description">
                                    You are requesting to make this product
                                    unavailable in your country.
                                </p>
                            )}

                            {error && (
                                <p className="error-message">{error}</p>
                            )}

                            <div className="form-actions">
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={closeRequestForm}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="primary-button"
                                    disabled={submitting}
                                >
                                    {submitting
                                        ? "Submitting..."
                                        : "Submit for Approval"}
                                </button>
                            </div>
                        </form>
                    </section>
                )}

                {/* Request History */}
                <section className="dashboard-section">
                    <div className="section-heading">
                        <div>
                            <h2>My Approval Requests</h2>
                            <p className="section-description">
                                Track requests submitted for your country.
                            </p>
                        </div>

                        <span className="count-label">
                            {requests.length} Requests
                        </span>
                    </div>

                    {requestLoading ? (
                        <p className="empty-message">
                            Loading request history...
                        </p>
                    ) : requestError ? (
                        <p className="error-message">{requestError}</p>
                    ) : requests.length === 0 ? (
                        <p className="empty-message">
                            You haven't submitted any requests yet.
                        </p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Product</th>
                                        <th>Request Type</th>
                                        <th>Requested Availability</th>
                                        <th>Requested Pack Sizes</th>
                                        <th>Status</th>
                                        <th>Reviewed By</th>
                                        <th>Rejection Reason</th>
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

export default CountryAdminDashboard;
