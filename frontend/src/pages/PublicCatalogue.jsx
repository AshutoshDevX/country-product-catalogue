
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";

const COUNTRIES = [
    { code: "GH", name: "Ghana" },
    { code: "KE", name: "Kenya" },
    { code: "UG", name: "Uganda" },
];

function PublicCatalogue() {
    const [country, setCountry] = useState("GH");
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const selectedCountry = COUNTRIES.find(
        (item) => item.code === country
    );

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/products/public/?country=${country}`
            );

            setProducts(response.data);
        } catch (err) {
            console.error("Public catalogue error:", err);

            setProducts([]);
            setError(
                err.response?.data?.detail ||
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [country]);

    const filteredProducts = useMemo(() => {
        return products.filter((product) =>
            product.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [products, search]);

    return (
        <div className="public-page">
            {/* Navigation */}
            <nav className="public-navbar">
                <Link to="/" className="public-brand">
                    <span className="public-brand-icon">PC</span>
                    ProductHub
                </Link>

                <Link to="/login" className="admin-login-link">
                    Admin Login →
                </Link>
            </nav>

            {/* Hero Section */}
            <section className="catalogue-hero">
                <span className="hero-label">
                    PRODUCT CATALOGUE
                </span>

                <h1>
                    Discover Our <span>Products</span>
                </h1>

                <p>
                    Explore our product range and available pack sizes
                    across different countries.
                </p>

                <div className="country-selector">
                    <label htmlFor="country">
                        Select your country
                    </label>

                    <select
                        id="country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                    >
                        {COUNTRIES.map((item) => (
                            <option
                                key={item.code}
                                value={item.code}
                            >
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>
            </section>

            {/* Catalogue */}
            <main className="public-catalogue">
                <div className="catalogue-heading">
                    <div>
                        <h2>
                            Products in {selectedCountry?.name}
                        </h2>

                        <p>
                            Browse products currently available in this country.
                        </p>
                    </div>

                    <span className="product-count">
                        {loading ? "Loading..." : `${filteredProducts.length} Products`}
                    </span>
                </div>

                {/* Search */}
                <div className="catalogue-search">
                    <input
                        type="text"
                        placeholder="Search products by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {loading ? (
                    <div className="catalogue-message">
                        Loading products...
                    </div>
                ) : error ? (
                    <div className="catalogue-message error-message">
                        {error}
                        <button
                            className="primary-button"
                            onClick={fetchProducts}
                        >
                            Try Again
                        </button>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="catalogue-message">
                        <h3>No products found</h3>
                        <p>
                            There are currently no matching products available
                            in {selectedCountry?.name}.
                        </p>
                    </div>
                ) : (
                    <div className="public-product-grid">
                        {filteredProducts.map((product) => (
                            <article
                                className="public-product-card"
                                key={product.id}
                            >
                                <div className="product-card-top">
                                    <div className="product-icon">
                                        {product.name.charAt(0).toUpperCase()}
                                    </div>

                                    <span className="available-label">
                                        Available
                                    </span>
                                </div>

                                <h3>{product.name}</h3>

                                <p className="product-description">
                                    {product.description ||
                                        "Explore this product from our catalogue."}
                                </p>

                                <div className="pack-size-section">
                                    <span className="pack-size-heading">
                                        Available Pack Sizes
                                    </span>

                                    <div className="public-pack-sizes">
                                        {product.pack_sizes?.length > 0 ? (
                                            product.pack_sizes.map((size) => (
                                                <span
                                                    className="public-pack-badge"
                                                    key={size}
                                                >
                                                    {size}
                                                </span>
                                            ))
                                        ) : (
                                            <span className="no-pack-sizes">
                                                No pack sizes available
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="public-footer">
                <p>
                    © {new Date().getFullYear()} ProductHub.
                    All rights reserved.
                </p>
            </footer>
        </div>
    );
}

export default PublicCatalogue;
