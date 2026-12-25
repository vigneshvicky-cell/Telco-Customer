import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "https://telco-customer.onrender.com/predict";
const yn = ["No", "Yes"];
const inet = ["No internet service", "No", "Yes"];

const fields = [
  { name: "gender", label: "Gender", options: ["Female", "Male"] },
  { name: "SeniorCitizen", label: "Senior Citizen", options: ["0", "1"] },
  { name: "Partner", label: "Partner", options: yn },
  { name: "Dependents", label: "Dependents", options: yn },
  { name: "tenure", label: "Tenure (months)", type: "number" },
  { name: "PhoneService", label: "Phone Service", options: yn },
  { name: "MultipleLines", label: "Multiple Lines", options: ["No phone service", "No", "Yes"] },
  { name: "InternetService", label: "Internet Service", options: ["DSL", "Fiber optic", "No"] },
  { name: "OnlineSecurity", label: "Online Security", options: inet },
  { name: "OnlineBackup", label: "Online Backup", options: inet },
  { name: "DeviceProtection", label: "Device Protection", options: inet },
  { name: "TechSupport", label: "Tech Support", options: inet },
  { name: "StreamingTV", label: "Streaming TV", options: inet },
  { name: "StreamingMovies", label: "Streaming Movies", options: inet },
  { name: "Contract", label: "Contract", options: ["Month-to-month", "One year", "Two year"] },
  { name: "PaperlessBilling", label: "Paperless Billing", options: yn },
  {
    name: "PaymentMethod",
    label: "Payment Method",
    options: ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
  },
  { name: "MonthlyCharges", label: "Monthly Charges", type: "number" },
  { name: "TotalCharges", label: "Total Charges", type: "number" },
];

const numeric = ["SeniorCitizen", "tenure", "MonthlyCharges", "TotalCharges"];

const initial = {
  gender: "Female", SeniorCitizen: "0", Partner: "No", Dependents: "No", tenure: "2",
  PhoneService: "Yes", MultipleLines: "No", InternetService: "Fiber optic",
  OnlineSecurity: "No", OnlineBackup: "No", DeviceProtection: "No", TechSupport: "No",
  StreamingTV: "Yes", StreamingMovies: "Yes", Contract: "Month-to-month",
  PaperlessBilling: "Yes", PaymentMethod: "Electronic check",
  MonthlyCharges: "95.5", TotalCharges: "190",
};

function useCountUp(target, duration = 1400) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);
  return value;
}

function Gauge({ probability, willChurn }) {
  const pct = useCountUp(probability * 100);
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className={`gauge ${willChurn ? "danger" : "safe"}`}>
      <svg viewBox="0 0 180 180">
        <circle className="gauge-bg" cx="90" cy="90" r={r} />
        <circle
          className="gauge-fg" cx="90" cy="90" r={r}
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
        />
      </svg>
      <div className="gauge-text">
        <span className="gauge-number">{pct.toFixed(1)}%</span>
        <span className="gauge-label">CHURN RISK</span>
      </div>
    </div>
  );
}

export default function App() {
  const [form, setForm] = useState(initial);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    const payload = {};
    for (const key in form) payload[key] = numeric.includes(key) ? Number(form[key]) : form[key];
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Server error " + res.status);
      const data = await res.json();
      setTimeout(() => { setResult(data); setLoading(false); }, 700);
    } catch (err) {
      setError("Backend not reachable. Check that uvicorn is running.");
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-glow" />
      <div className="grid-floor" />
      <div className="scanlines" />
      <main className="container">
        <header>
          <h1 className="glitch" data-text="CHURN PREDICTOR">CHURN PREDICTOR</h1>
          <p className="subtitle">// customer retention scanner v1.0</p>
        </header>

        <form className="panel" onSubmit={handleSubmit}>
          <div className="fields">
            {fields.map((f, i) => (
              <label className="field" key={f.name} style={{ "--i": i }}>
                <span>{f.label}</span>
                {f.options ? (
                  <select name={f.name} value={form[f.name]} onChange={handleChange}>
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    type="number" step="any" min="0" required
                    name={f.name} value={form[f.name]} onChange={handleChange}
                  />
                )}
              </label>
            ))}
          </div>
          <button className="launch" type="submit" disabled={loading}>
            {loading ? "SCANNING..." : "RUN PREDICTION"}
          </button>
          {loading && <div className="spinner" />}
          {error && <p className="error">{error}</p>}
        </form>

        {result && (
          <section className={`panel result ${result.will_churn ? "danger" : "safe"}`}>
            <Gauge probability={result.churn_probability} willChurn={result.will_churn} />
            <div className="verdict">
              <h2>{result.will_churn ? "CUSTOMER LIKELY TO LEAVE" : "CUSTOMER LIKELY TO STAY"}</h2>
              <p>
                {result.will_churn
                  ? "High risk. Offer a discount or a longer contract."
                  : "Low risk. This customer looks loyal."}
              </p>
            </div>
          </section>
        )}
      </main>
    </>
  );
}