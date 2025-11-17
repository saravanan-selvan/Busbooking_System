"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/Styles/dashborad.module.css";
import { 
  FaBusAlt, 
  FaPlus, 
  FaRocket,
  FaArrowLeft
} from "react-icons/fa";

export default function AddBusPage() {
  const router = useRouter();
  const [newBus, setNewBus] = useState({
    busNumber: "",
    busName: "",
    start: "",
    end: "",
    totalSeats: "",
    lowerSeats: "",
    upperSeats: "",
    seatType: "seater",
    layout: "2+1",
    driverName: "",
    driverPhone: "",
    startTime: "",
    endTime: "",
    price: ""
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/status");
        const data = await res.json();
        if (!data.authenticated) router.push("/");
      } catch (error) {
        router.push("/");
      }
    };
    checkAuth();
  }, [router]);

  const handleChange = (e) => {
    setNewBus(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddBus = async () => {
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await fetch("/api/admin/buses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBus)
      });

      const data = await res.json();

      if (res.ok) {
        setMessage({ text: "Bus added successfully!", type: "success" });
        // Reset form
        setNewBus({
          busNumber: "",
          busName: "",
          start: "",
          end: "",
          totalSeats: "",
          lowerSeats: "",
          upperSeats: "",
          seatType: "seater",
          layout: "2+1",
          driverName: "",
          driverPhone: "",
          startTime: "",
          endTime: "",
          price: ""
        });
        // Redirect to dashboard after 1.5 seconds
        setTimeout(() => {
          router.push("/admin/dashboard");
        }, 1500);
      } else {
        setMessage({ text: data.message || "Failed to add bus", type: "error" });
      }
    } catch (error) {
      console.error("Error adding bus:", error);
      setMessage({ text: "An error occurred. Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles["dashboard-container"]}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
        <button 
          onClick={() => router.push("/admin/dashboard")}
          className={styles["back-button"]}
          style={{ 
            padding: "0.5rem 1rem", 
            background: "#95a5a6", 
            color: "white", 
            border: "none", 
            borderRadius: "8px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            fontSize: "0.9rem"
          }}
        >
          <FaArrowLeft /> Back to Dashboard
        </button>
        <h2 className={styles["dashboard-heading"]}>
          <FaPlus /> Add New Bus
        </h2>
      </div>

      <div className={styles["form-section"]}>
        <div className={styles["form-grid"]}>
          {["busNumber", "busName", "start", "end", "startTime", "endTime", "totalSeats", "lowerSeats", "upperSeats", "driverName", "driverPhone", "price"].map(field => (
            <input
              key={field}
              name={field}
              value={newBus[field]}
              onChange={handleChange}
              placeholder={field.replace(/([A-Z])/g, ' $1').trim()}
              className={styles["form-input"]}
              type={field === "price" || field.includes("Seats") ? "number" : "text"}
            />
          ))}
          <select name="seatType" value={newBus.seatType} onChange={handleChange} className={styles["form-input"]}>
            <option value="seater">Seater</option>
            <option value="sleeper">Sleeper</option>
          </select>
          <select name="layout" value={newBus.layout} onChange={handleChange} className={styles["form-input"]}>
            <option value="1+2">1 + 2</option>
            <option value="2+2">2 + 2</option>
            <option value="1+1">1 + 1</option>
            <option value="2+3">2 + 3</option>
          </select>
        </div>

        {message.text && (
          <div style={{
            marginTop: "1rem",
            padding: "1rem",
            borderRadius: "8px",
            background: message.type === "success" ? "#d4edda" : "#f8d7da",
            color: message.type === "success" ? "#155724" : "#721c24",
            border: `1px solid ${message.type === "success" ? "#c3e6cb" : "#f5c6cb"}`
          }}>
            {message.text}
          </div>
        )}

        <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
          <button 
            onClick={handleAddBus} 
            className={styles["add-button"]}
            disabled={loading}
          >
            <FaRocket /> {loading ? "Adding..." : "Add Bus"}
          </button>
          <button 
            onClick={() => router.push("/admin/dashboard")}
            style={{
              padding: "1rem 2rem",
              background: "#95a5a6",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "1.15rem",
              fontWeight: "700",
              transition: "all 0.3s"
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

