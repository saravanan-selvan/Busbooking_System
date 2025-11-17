"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/Styles/dashborad.module.css";
import { 
  FaBusAlt, 
  FaPlus, 
  FaList, 
  FaMapMarkedAlt, 
  FaClock, 
  FaUserTie, 
  FaChair, 
  FaArrowDown, 
  FaArrowUp, 
  FaRupeeSign, 
  FaTrash, 
  FaClipboardList, 
  FaEye, 
  FaCalendar
} from "react-icons/fa";

export default function AdminDashboard() {
  const router = useRouter();
  const [buses, setBuses] = useState([]);
  const [expandedBusId, setExpandedBusId] = useState(null);

  const handleDeleteBus = async (id) => {
    if (!confirm("Are you sure you want to delete this bus?")) return;
    try {
      const res = await fetch(`/api/admin/buses/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        setBuses(prev => prev.filter(bus => bus._id !== id));
        alert("Bus deleted successfully!");
      } else {
        alert(data.error || "Failed to delete bus. You can only delete your own buses.");
      }
    } catch (error) {
      console.error("Error deleting bus:", error);
      alert("An error occurred while deleting the bus.");
    }
  };

  const toggleDetails = (busId) => {
    setExpandedBusId(prev => (prev === busId ? null : busId));
  };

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
  }, []);

  const fetchBuses = async () => {
    try {
      const res = await fetch("/api/admin/buses");
      const data = await res.json();
      if (res.ok) {
        setBuses(data.buses || []);
      } else {
        console.error("Failed to fetch buses:", data.message);
        setBuses([]);
      }
    } catch (error) {
      console.error("Error fetching buses:", error);
      setBuses([]);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  // Refresh buses when page becomes visible again (when user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchBuses();
      }
    };

    const handleFocus = () => {
      fetchBuses();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, []);


  return (
    <div className={styles["dashboard-container"]}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <h2 className={styles["dashboard-heading"]}><FaBusAlt /> Admin Dashboard - Manage Your Buses</h2>
        <button 
          onClick={() => router.push("/admin/dashboard/add-bus")}
          className={styles["add-button"]}
          style={{ margin: 0 }}
        >
          <FaPlus /> Add New Bus
        </button>
      </div>

      <h3 className={styles["section-title"]}><FaList /> Existing Buses</h3>
      {buses.length === 0 ? (
        <div style={{ 
          textAlign: "center", 
          padding: "3rem", 
          background: "rgba(255,255,255,0.9)", 
          borderRadius: "16px",
          marginTop: "2rem"
        }}>
          <FaBusAlt size={64} style={{ color: "#bdc3c7", marginBottom: "1rem" }} />
          <p style={{ fontSize: "1.2rem", color: "#7f8c8d", marginBottom: "1rem" }}>
            No buses found. Start by adding your first bus!
          </p>
          <button 
            onClick={() => router.push("/admin/dashboard/add-bus")}
            className={styles["add-button"]}
          >
            <FaPlus /> Add Your First Bus
          </button>
        </div>
      ) : (
        <ul className={styles["bus-list"]}>
          {buses.map((bus, index) => (
          <li key={index} className={styles["bus-card"]}>
            <h4>{bus.busName} - {bus.busNumber}</h4>
            <p><strong><FaMapMarkedAlt /> Route:</strong> {bus.start} → {bus.end}</p>
            <p><strong><FaClock /> Time:</strong> {bus.startTime} - {bus.endTime}</p>
            <p><strong><FaUserTie /> Driver:</strong> {bus.driverName} ({bus.driverPhone})</p>
            <p><strong><FaChair /> Seats:</strong> {bus.totalSeats} ({bus.seatType}, {bus.layout} layout)</p>
            <p><strong><FaArrowDown /> Lower:</strong> {bus.lowerSeats} &nbsp; <strong><FaArrowUp /> Upper:</strong> {bus.upperSeats}</p>
            <p><strong><FaRupeeSign /> Price:</strong> ₹{bus.price}</p>
            <div className={styles["button-group"]}>
              <button className={styles["delete-button"]} onClick={() => handleDeleteBus(bus._id)}>
                <FaTrash /> Delete
              </button>
              <button 
                className={styles["view-button"]} 
                onClick={() => router.push(`/admin/bookings?busId=${bus._id}`)}
              >
                <FaClipboardList /> View Booking Details
              </button>
              <button className={styles["quick-view-button"]} onClick={() => toggleDetails(bus._id)}>
                <FaEye /> Quick View
              </button>
            </div>

            {expandedBusId === bus._id && (
              <div className={styles["bookings-list"]}>
                <h5><FaCalendar /> Bookings (Sorted by Date)</h5>
                <ul>
                  {[...bus.bookedSeats || []]
                    .sort((a, b) => new Date(a.journeyDate) - new Date(b.journeyDate))
                    .map((seat, idx) => (
                      <li key={idx} className={styles["booking-entry"]}>
                        <strong>Seat:</strong> {seat.seat} |
                        <strong> Name:</strong> {seat.name} |
                        <strong> Gender:</strong> {seat.gender} |
                        <strong> Date:</strong> {seat.journeyDate}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </li>
          ))}
        </ul>
      )}
    </div>
  );
}
