"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "@/components/Styles/userAvailablebus.module.css";
import { 
  FaBusAlt, 
  FaMapMarkedAlt, 
  FaClock, 
  FaUserTie, 
  FaChair, 
  FaRupeeSign,
  FaSearch,
  FaTimes
} from "react-icons/fa";

export default function HomePage() {
  const router = useRouter();
  const [buses, setBuses] = useState([]);
  const [allBuses, setAllBuses] = useState([]);
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");

  // 🔐 Check if user is authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/status");
        const data = await res.json();
        if (!data.authenticated) {
          router.push("/");
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        router.push("/");
      }
    };

    checkAuth();
  }, [router]);

  // 🚍 Fetch buses
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const res = await fetch("/api/admin/buses");
        const data = await res.json();
        setAllBuses(data.buses || []);
        setBuses(data.buses || []);
      } catch (error) {
        console.error("Failed to load buses:", error);
      }
    };

    fetchBuses();
  }, []);

  // Filter buses based on search
  useEffect(() => {
    let filtered = allBuses;

    if (searchFrom.trim()) {
      filtered = filtered.filter(bus => 
        bus.start.toLowerCase().includes(searchFrom.toLowerCase().trim())
      );
    }

    if (searchTo.trim()) {
      filtered = filtered.filter(bus => 
        bus.end.toLowerCase().includes(searchTo.toLowerCase().trim())
      );
    }

    setBuses(filtered);
  }, [searchFrom, searchTo, allBuses]);

  const clearSearch = () => {
    setSearchFrom("");
    setSearchTo("");
  };

  return (
    <div className={styles.dashboardContainer}>
      <h2 className={styles.heading}>Available Buses</h2>

      {/* Search Section */}
      <div className={styles.searchSection}>
        <div className={styles.searchBox}>
          <FaSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="From (e.g., Surandai)"
            value={searchFrom}
            onChange={(e) => setSearchFrom(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.searchBox}>
          <FaMapMarkedAlt className={styles.searchIcon} />
          <input
            type="text"
            placeholder="To (e.g., Chennai)"
            value={searchTo}
            onChange={(e) => setSearchTo(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        {(searchFrom || searchTo) && (
          <button onClick={clearSearch} className={styles.clearButton}>
            <FaTimes /> Clear
          </button>
        )}
      </div>

      {searchFrom || searchTo ? (
        <div className={styles.searchResults}>
          Found {buses.length} bus{buses.length !== 1 ? 'es' : ''} matching your search
        </div>
      ) : null}

      {buses.length === 0 ? (
        <div className={styles.noBuses}>
          <FaBusAlt size={48} style={{ color: "#bdc3c7", marginBottom: "1rem" }} />
          <p>No buses available{searchFrom || searchTo ? " matching your search" : ""}.</p>
          {(searchFrom || searchTo) && (
            <button onClick={clearSearch} className={styles.clearSearchButton}>
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <ul className={styles.busList}>
          {buses.map((bus, index) => (
            <li key={index} className={styles.busCard}>
              <h4 className={styles.busTitle}>
                <FaBusAlt /> {bus.busName} - {bus.busNumber}
              </h4>
              <p className={styles.busInfo}>
                <span className={styles.busIcon}><FaMapMarkedAlt /></span>
                Route: {bus.start} → {bus.end}
              </p>
              <p className={styles.busInfo}>
                <span className={styles.busIcon}><FaClock /></span>
                Time: {bus.startTime} - {bus.endTime}
              </p>
              <p className={styles.busInfo}>
                <span className={styles.busIcon}><FaUserTie /></span>
                Driver: {bus.driverName} ({bus.driverPhone})
              </p>
              <p className={styles.busInfo}>
                <span className={styles.busIcon}><FaChair /></span>
                Seats: <span className={styles.seatsBadge}>{bus.totalSeats}</span>
              </p>
              <p className={styles.busInfo}>
                <span className={styles.busIcon}><FaRupeeSign /></span>
                Price: {bus.price}</p>
              <button
                onClick={() => router.push(`/user/booking/${bus._id}`)}
                className={styles.bookButton}
              >
                Book Now
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
