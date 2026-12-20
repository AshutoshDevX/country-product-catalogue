
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await login(email, password);

            if (user.role === "SUPER_ADMIN") {
                navigate("/admin/super-admin");
            } else if (user.role === "COUNTRY_ADMIN") {
                navigate("/admin/country-admin");
            } else {
                setError("Your account does not have access to the dashboard.");
            }
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                "Invalid email or password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <style>{`
                * {
                    box-sizing: border-box;
                }

                .login-page {
                    min-height: 100vh;
                    display: flex;
                    background: #f7f8fc;
                    font-family: Inter, -apple-system, BlinkMacSystemFont,
                        "Segoe UI", sans-serif;
                }

                .login-left {
                    width: 52%;
                    min-height: 100vh;
                    padding: 42px 8%;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    background: linear-gradient(145deg, #172554, #1e40af 65%, #2563eb);
                    color: white;
                    position: relative;
                    overflow: hidden;
                }

                .login-left::before,
                .login-left::after {
                    content: "";
                    position: absolute;
                    border: 1px solid rgba(255,255,255,0.12);
                    border-radius: 50%;
                    pointer-events: none;
                }

                .login-left::before {
                    width: 480px;
                    height: 480px;
                    right: -180px;
                    top: 18%;
                }

                .login-left::after {
                    width: 340px;
                    height: 340px;
                    right: -110px;
                    top: 27%;
                }

                .login-brand {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    position: relative;
                    z-index: 1;
                }

                .login-brand-icon {
                    width: 42px;
                    height: 42px;
                    border-radius: 12px;
                    display: grid;
                    place-items: center;
                    background: white;
                    color: #1d4ed8;
                    font-weight: 800;
                    font-size: 17px;
                }

                .login-brand h2 {
                    font-size: 21px;
                    margin: 0;
                    letter-spacing: -0.5px;
                }

                .login-brand span {
                    display: block;
                    font-size: 11px;
                    color: #bfdbfe;
                    margin-top: 3px;
                }

                .login-hero {
                    max-width: 490px;
                    position: relative;
                    z-index: 1;
                }

                .login-eyebrow {
                    display: inline-block;
                    padding: 8px 13px;
                    border: 1px solid rgba(255,255,255,0.25);
                    background: rgba(255,255,255,0.08);
                    border-radius: 30px;
                    font-size: 12px;
                    letter-spacing: 0.5px;
                    margin-bottom: 25px;
                }

                .login-hero h1 {
                    font-size: clamp(35px, 4vw, 54px);
                    line-height: 1.12;
                    letter-spacing: -2px;
                    margin: 0 0 20px;
                    font-weight: 750;
                }

                .login-hero p {
                    font-size: 15px;
                    line-height: 1.8;
                    color: #dbeafe;
                    max-width: 420px;
                }

                .login-features {
                    display: grid;
                    gap: 17px;
                    margin-top: 38px;
                }

                .login-feature {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    font-size: 14px;
                    color: #eff6ff;
                }

                .login-feature-icon {
                    width: 30px;
                    height: 30px;
                    border-radius: 9px;
                    display: grid;
                    place-items: center;
                    background: rgba(255,255,255,0.13);
                }

                .login-footer {
                    color: #bfdbfe;
                    font-size: 12px;
                    position: relative;
                    z-index: 1;
                }

                .login-right {
                    width: 48%;
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 40px;
                    background: #f8fafc;
                }

                .login-card {
                    width: 100%;
                    max-width: 420px;
                }

                .login-mobile-brand {
                    display: none;
                }

                .login-heading {
                    margin-bottom: 34px;
                }

                .login-heading h2 {
                    color: #111827;
                    font-size: 30px;
                    letter-spacing: -1px;
                    margin: 0 0 9px;
                }

                .login-heading p {
                    color: #6b7280;
                    font-size: 14px;
                    margin: 0;
                }

                .login-form-group {
                    margin-bottom: 21px;
                }

                .login-form-group label {
                    display: block;
                    font-size: 13px;
                    font-weight: 600;
                    color: #374151;
                    margin-bottom: 9px;
                }

                .login-input-wrap {
                    position: relative;
                }

                .login-input {
                    width: 100%;
                    height: 49px;
                    border: 1px solid #dbe1ea;
                    border-radius: 9px;
                    padding: 0 14px;
                    font-size: 14px;
                    color: #111827;
                    background: white;
                    outline: none;
                    transition: 0.2s;
                }

                .login-input:focus {
                    border-color: #2563eb;
                    box-shadow: 0 0 0 3px rgba(37,99,235,0.10);
                }

                .login-password {
                    padding-right: 65px;
                }

                .login-toggle-password {
                    position: absolute;
                    right: 13px;
                    top: 50%;
                    transform: translateY(-50%);
                    border: none;
                    background: transparent;
                    color: #2563eb;
                    font-size: 12px;
                    font-weight: 600;
                    cursor: pointer;
                }

                .login-error {
                    padding: 12px 14px;
                    margin-bottom: 18px;
                    border-radius: 8px;
                    background: #fef2f2;
                    color: #b91c1c;
                    font-size: 13px;
                    border: 1px solid #fecaca;
                }

                .login-submit {
                    width: 100%;
                    height: 49px;
                    border: none;
                    border-radius: 9px;
                    background: #2563eb;
                    color: white;
                    font-size: 14px;
                    font-weight: 650;
                    cursor: pointer;
                    margin-top: 8px;
                    transition: 0.2s;
                }

                .login-submit:hover:not(:disabled) {
                    background: #1d4ed8;
                    transform: translateY(-1px);
                    box-shadow: 0 5px 14px rgba(37,99,235,0.2);
                }

                .login-submit:disabled {
                    opacity: 0.65;
                    cursor: not-allowed;
                }

                .login-back {
                    text-align: center;
                    margin-top: 26px;
                    font-size: 13px;
                    color: #6b7280;
                }

                .login-back a {
                    color: #2563eb;
                    text-decoration: none;
                    font-weight: 600;
                }

                .login-security {
                    margin-top: 32px;
                    padding-top: 20px;
                    border-top: 1px solid #e5e7eb;
                    display: flex;
                    justify-content: center;
                    gap: 7px;
                    color: #9ca3af;
                    font-size: 11px;
                }

                @media (max-width: 850px) {
                    .login-left {
                        display: none;
                    }

                    .login-right {
                        width: 100%;
                        padding: 28px 22px;
                    }

                    .login-mobile-brand {
                        display: flex;
                        align-items: center;
                        gap: 10px;
                        margin-bottom: 55px;
                    }

                    .login-mobile-brand .login-brand-icon {
                        background: #2563eb;
                        color: white;
                    }

                    .login-mobile-brand h2 {
                        font-size: 19px;
                        color: #111827;
                        margin: 0;
                    }

                    .login-mobile-brand span {
                        display: block;
                        font-size: 11px;
                        color: #6b7280;
                    }
                }
            `}</style>

            <section className="login-left">
                <div className="login-brand">
                    <div className="login-brand-icon">PH</div>
                    <div>
                        <h2>ProductHub</h2>
                        <span>Catalogue Management System</span>
                    </div>
                </div>

                <div className="login-hero">
                    <div className="login-eyebrow">
                        PRODUCT MANAGEMENT PLATFORM
                    </div>

                    <h1>
                        One catalogue.
                        <br />
                        Every country.
                        <br />
                        Total control.
                    </h1>

                    <p>
                        Manage your global product catalogue, configure
                        country-specific availability, and streamline
                        approvals — all from one central platform.
                    </p>

                    <div className="login-features">
                        <div className="login-feature">
                            <span className="login-feature-icon">✓</span>
                            Centralized product management
                        </div>
                        <div className="login-feature">
                            <span className="login-feature-icon">✓</span>
                            Country-wise catalogue configuration
                        </div>
                        <div className="login-feature">
                            <span className="login-feature-icon">✓</span>
                            Secure maker-checker approvals
                        </div>
                    </div>
                </div>

                <div className="login-footer">
                    © 2026 ProductHub. All rights reserved.
                </div>
            </section>

            <section className="login-right">
                <div className="login-card">
                    <div className="login-mobile-brand">
                        <div className="login-brand-icon">PH</div>
                        <div>
                            <h2>ProductHub</h2>
                            <span>Catalogue Management</span>
                        </div>
                    </div>

                    <div className="login-heading">
                        <h2>Welcome back</h2>
                        <p>Enter your credentials to access your account.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="login-form-group">
                            <label htmlFor="email">Email address</label>
                            <input
                                id="email"
                                type="email"
                                className="login-input"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="login-form-group">
                            <label htmlFor="password">Password</label>
                            <div className="login-input-wrap">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    className="login-input login-password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="login-toggle-password"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? "Hide" : "Show"}
                                </button>
                            </div>
                        </div>

                        {error && (
                            <div className="login-error">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="login-submit"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in to ProductHub →"}
                        </button>
                    </form>

                    <div className="login-back">
                        Looking for products?{" "}
                        <Link to="/">Explore public catalogue</Link>
                    </div>

                    <div className="login-security">
                        <span>🔒</span>
                        Secure access · Role-based authentication
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Login;
