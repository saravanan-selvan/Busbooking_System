"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import styles from "@/components/Styles/bookings.module.css";
import { FaTicketAlt, FaUser, FaBus, FaPhone, FaCheckCircle, FaClock, FaSearch, FaHandPaper, FaUserCheck } from "react-icons/fa";

export default function AdminBookingsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const busId = searchParams.get("busId");
  const [bookings, setBookings] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState("all"); // all, confirmed, pending
  const [selectedBus, setSelectedBus] = useState(null);
  const [seatSearch, setSeatSearch] = useState(""); // Search by seat number
  const [welcomeLoading, setWelcomeLoading] = useState({});

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/status");
        const data = await res.json();
        if (!data.authenticated) {
          router.push("/");
        }
      } catch (error) {
        router.push("/");
      }
    };
    checkAuth();
  }, [router]);

  useEffect(() => {
    fetchBookings();
  }, [busId]);

  useEffect(() => {
    if (busId && allBookings.length > 0) {
      // Filter bookings by busId - convert both to strings for comparison
      const filtered = allBookings.filter(booking => 
        booking.busId && String(booking.busId._id) === String(busId)
      );
      setBookings(filtered);
      
      // Get bus info from first booking
      if (filtered.length > 0 && filtered[0].busId) {
        setSelectedBus(filtered[0].busId);
      } else {
        setSelectedBus(null);
      }
    } else if (!busId) {
      setBookings(allBookings);
      setSelectedBus(null);
    }
  }, [busId, allBookings]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const url = busId ? `/api/admin/bookings?busId=${busId}` : "/api/admin/bookings";
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.success) {
        setAllBookings(data.bookings || []);
        if (busId) {
          // Filter bookings by busId - convert both to strings for comparison
          const filtered = data.bookings.filter(booking => 
            booking.busId && String(booking.busId._id) === String(busId)
          );
          setBookings(filtered);
          if (filtered.length > 0 && filtered[0].busId) {
            setSelectedBus(filtered[0].busId);
          } else {
            setSelectedBus(null);
          }
        } else {
          setBookings(data.bookings || []);
          setSelectedBus(null);
        }
      } else {
        setError("Failed to load bookings");
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setError("Error loading bookings");
    } finally {
      setLoading(false);
    }
  };


  const handleWelcome = async (bookingId) => {
    const id = bookingId?.toString();
    if (!id) return;

    setError("");
    setWelcomeLoading((prev) => ({ ...prev, [id]: true }));

    try {
      const res = await fetch(`/api/admin/bookings/${id}/welcome`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to welcome passenger.");
      }

      setAllBookings((prev) =>
        prev.map((booking) =>
          booking._id.toString() === id
            ? { ...booking, isBoarded: true, boardedAt: data.boardedAt }
            : booking
        )
      );

      alert(data.message || "Passenger welcomed successfully.");
    } catch (err) {
      console.error("Error welcoming passenger:", err);
      setError(err.message || "Failed to welcome passenger.");
    } finally {
      setWelcomeLoading((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const filteredBookings = bookings.filter(booking => {
    // Filter by status
    const statusMatch = filterStatus === "all" || booking.status === filterStatus;
    
    // Filter by seat search
    const seatMatch = !seatSearch || (booking.selectedSeats && booking.selectedSeats.some(seat => 
      String(seat).toLowerCase().includes(seatSearch.toLowerCase().trim())
    ));
    
    return statusMatch && seatMatch;
  });

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading bookings...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.heading}>
        <FaTicketAlt /> Booking Details - {selectedBus ? `${selectedBus.busName} (${selectedBus.busNumber})` : "All Passengers"}
      </h1>

      {selectedBus && (
        <div className={styles.busFilterBanner}>
          <div className={styles.busFilterInfo}>
            <FaBus /> Showing bookings for: <strong>{selectedBus.busName}</strong> ({selectedBus.busNumber}) - {selectedBus.start} → {selectedBus.end}
          </div>
        </div>
      )}

      {/* Search by Seat */}
      <div className={styles.searchContainer}>
        <div className={styles.searchBox}>
          <FaSearch className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search by seat number (e.g., 1, 5, 12...)"
            value={seatSearch}
            onChange={(e) => setSeatSearch(e.target.value)}
            className={styles.searchInput}
          />
          {seatSearch && (
            <button
              className={styles.clearSearchButton}
              onClick={() => setSeatSearch("")}
              title="Clear search"
            >
              ×
            </button>
          )}
        </div>
        {seatSearch && (
          <div className={styles.searchResults}>
            Found {filteredBookings.length} booking(s) with seat {seatSearch}
          </div>
        )}
      </div>

      <div className={styles.filters}>
        <button
          className={filterStatus === "all" ? styles.filterActive : styles.filterButton}
          onClick={() => setFilterStatus("all")}
        >
          All Bookings ({filteredBookings.length})
        </button>
        <button
          className={filterStatus === "confirmed" ? styles.filterActive : styles.filterButton}
          onClick={() => setFilterStatus("confirmed")}
        >
          <FaCheckCircle /> Confirmed ({filteredBookings.filter(b => b.status === "confirmed").length})
        </button>
        <button
          className={filterStatus === "pending" ? styles.filterActive : styles.filterButton}
          onClick={() => setFilterStatus("pending")}
        >
          <FaClock /> Pending ({filteredBookings.filter(b => b.status === "pending").length})
        </button>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      {filteredBookings.length === 0 ? (
        <div className={styles.noBookings}>
          <FaTicketAlt size={48} />
          <p>No bookings found</p>
        </div>
      ) : (
        <div className={styles.bookingsGrid}>
          {filteredBookings.map((booking) => {
            const bookingId = booking._id?.toString();
            const isSendingWelcome = Boolean(welcomeLoading[bookingId]);
            const passengerFirstName = booking.userInfo?.name?.split(" ")[0] || "Passenger";

            return (
            <div key={bookingId} className={styles.bookingCard}>
              <div className={styles.cardHeader}>
                <div className={styles.bookingId}>
                  Booking ID: {booking._id.toString().slice(-8).toUpperCase()}
                </div>
                <div className={styles.statusGroup}>
                  <div className={`${styles.statusBadge} ${styles[booking.status]}`}>
                    {booking.status === "confirmed" ? (
                      <><FaCheckCircle /> Confirmed</>
                    ) : (
                      <><FaClock /> Pending</>
                    )}
                  </div>
                  {booking.isBoarded && (
                    <div className={`${styles.statusBadge} ${styles.boarded}`}>
                      <FaUserCheck /> Boarded
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.cardBody}>
                {/* One Line Passenger Information */}
                <div className={styles.oneLineInfo}>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}><FaUser /> Name:</span>
                    <span className={styles.infoValue}>{booking.userInfo?.name || "N/A"}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}><FaPhone /> Phone:</span>
                    <span className={styles.infoValue}>{booking.userInfo?.phone || "N/A"}</span>
                  </div>
                  <div className={styles.infoRow}>
                    <span className={styles.infoLabel}>Seats:</span>
                    <span className={styles.seats}>
                      {booking.selectedSeats?.join(", ") || "N/A"}
                    </span>
                  </div>
                  {booking.isBoarded && booking.boardedAt && (
                    <div className={styles.infoRow}>
                      <span className={styles.infoLabel}><FaUserCheck /> Boarded:</span>
                      <span className={styles.infoValue}>{formatDateTime(booking.boardedAt)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className={styles.cardFooter}>
                <button
                  className={`${styles.welcomeButton} ${booking.isBoarded ? styles.boardedButton : ""} ${isSendingWelcome ? styles.loadingButton : ""}`}
                  onClick={() => handleWelcome(bookingId)}
                  disabled={booking.isBoarded || isSendingWelcome}
                >
                  {booking.isBoarded ? (
                    <>
                      <FaUserCheck /> Passenger boarded
                    </>
                  ) : isSendingWelcome ? (
                    <>Sending...</>
                  ) : (
                    <>
                      <FaHandPaper /> Welcome {passengerFirstName}
                    </>
                  )}
                </button>
              </div>
            </div>
          );
          })}
        </div>
      )}
    </div>
  );
}

