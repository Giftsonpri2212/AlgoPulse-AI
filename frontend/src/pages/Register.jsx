import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError("");

      const res = await api.post("/auth/register", form);

      localStorage.setItem("token", res.data.token);
      if (res.data.user)
        localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>⚡</div>
        <h2 style={styles.title}>Create Account</h2>
        <p style={styles.subtitle}>Join AlgoPulse AI today</p>

        <form onSubmit={handleSubmit}>
          {[
            {
              name: "name",
              label: "Full Name",
              type: "text",
              placeholder: "John Doe",
            },
            {
              name: "email",
              label: "Email",
              type: "email",
              placeholder: "you@email.com",
            },
            {
              name: "password",
              label: "Password",
              type: "password",
              placeholder: "••••••••",
            },
            {
              name: "college",
              label: "College (optional)",
              type: "text",
              placeholder: "IIT Delhi",
            },
          ].map(({ name, label, type, placeholder }) => (
            <div key={name} style={styles.field}>
              <label style={styles.label}>{label}</label>
              <input
                name={name}
                type={type}
                placeholder={placeholder}
                value={form[name]}
                onChange={onChange}
                required={name !== "college"}
                style={styles.input}
              />
            </div>
          ))}

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? "Creating account..." : "Register →"}
          </button>
        </form>

        <p style={styles.foot}>
          Already have an account?{" "}
          <Link to="/login" style={styles.link}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "radial-gradient(ellipse at top, #1a1040 0%, #0f1117 60%)",
  },
  card: {
    background: "#13151f",
    border: "1px solid #1e2130",
    borderRadius: 16,
    padding: "40px 36px",
    width: "100%",
    maxWidth: 400,
  },
  logo: { fontSize: 36, textAlign: "center", marginBottom: 12 },
  title: { color: "#fff", fontSize: 22, fontWeight: 700, textAlign: "center" },
  subtitle: {
    color: "#64748b",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 28,
  },
  field: { marginBottom: 16 },
  label: {
    display: "block",
    fontSize: 13,
    color: "#94a3b8",
    marginBottom: 6,
    fontWeight: 500,
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    background: "#0f1117",
    border: "1px solid #1e2130",
    borderRadius: 8,
    color: "#e2e8f0",
    fontSize: 14,
    outline: "none",
  },
  error: {
    background: "#2d1515",
    border: "1px solid #ef4444",
    color: "#ef4444",
    padding: "10px 14px",
    borderRadius: 8,
    fontSize: 13,
    marginBottom: 12,
  },
  btn: {
    width: "100%",
    padding: "12px",
    background: "#7c6ff7",
    color: "#fff",
    border: "none",
    borderRadius: 8,
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    marginTop: 8,
  },
  foot: { textAlign: "center", marginTop: 20, fontSize: 14, color: "#64748b" },
  link: { color: "#7c6ff7", fontWeight: 600, textDecoration: "none" },
};
