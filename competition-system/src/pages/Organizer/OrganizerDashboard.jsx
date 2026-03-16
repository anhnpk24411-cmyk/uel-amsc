import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { users } from "../../data/usersdata";
import { COMPETITIONS_DATA } from "../../data/competitionsData";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import "./OrganizerDashboard.css";

const TABS = [
  { key: "published", label: "Approval Published" },
  { key: "draft",     label: "Draft" },
  { key: "past",      label: "Past" },
];

function OrganizerDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("published");
  const [announcement, setAnnouncement] = useState(null);

  /* ── Current organizer ── */
  const stored   = JSON.parse(localStorage.getItem("uel_auth_user") || "null");
  const liveUser = users.find((u) => u.id === stored?.id) || stored;
  const profile  = liveUser?.profile || {};
  const orgName  = profile.clubName || profile.fullName || liveUser?.username || "Organizer";

  if (!liveUser) { navigate("/login"); return null; }

  /* ── Map myEvents ids to full competition data ── */
  const myEventIds  = (profile.myEvents || []).map((e) => e.competitionId || e.id);
  const allOrgEvents = myEventIds.length > 0
    ? COMPETITIONS_DATA.filter((c) => myEventIds.includes(c.id))
    : COMPETITIONS_DATA; /* fallback: show all for demo */

  /* ── Tab filter ── */
  const visibleEvents = allOrgEvents.filter((e) => {
    if (activeTab === "past")      return e.status === "ended";
    if (activeTab === "draft")     return e.status === "draft";
    return e.status !== "ended" && e.status !== "draft";
  });

  return (
    <div className="org-dashboard">
      {/* ── BLURRED FULL-PAGE BACKGROUND ── */}
      <div
        className="org-bg-blur"
        style={{ backgroundImage: `url(${profile.coverImage || "/3.jpg"})` }}
      />

      <Header />

      <main className="org-main">

        {/* ── HERO CARD ── */}
        <div className="org-hero-card">
          <div
            className="org-cover"
            style={{ backgroundImage: `url(${profile.coverImage || "/3.jpg"})` }}
          />
          <div className="org-profile-row">
            <div className="org-identity">
              <div className="org-avatar-circle">
                {profile.avatar
                  ? <img src={profile.avatar} alt={orgName} className="org-avatar-img" />
                  : <span className="org-avatar-letter">{orgName.charAt(0).toUpperCase()}</span>
                }
              </div>
              <div className="org-name-block">
                <h1 className="org-name">{orgName}</h1>
                <p className="org-bio">{profile.bio}</p>
              </div>
            </div>
            <div className="org-hero-actions">
              <button className="org-btn-outline" onClick={() => navigate("/profile")}>
                👤 View Profile
              </button>
              <button className="org-btn-outline" onClick={() => alert("Article Management — coming soon!")}>
                ⚙️ Article Management
              </button>
              <button className="org-btn-solid" onClick={() => navigate("/create-event")}>
                ✏️ Create New Event
              </button>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="org-tabs-bar">
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              className={`org-tab-btn ${activeTab === key ? "active" : ""}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── EVENT LIST ── */}
        <div className="org-event-list">
          {visibleEvents.length === 0 ? (
            <div className="org-empty">
              <span>📭</span>
              <p>No events in this category yet.</p>
              <button className="org-btn-solid" onClick={() => navigate("/create-event")}>
                + Create New Event
              </button>
            </div>
          ) : (
            visibleEvents.map((event) => (
              <div key={event.id} className="org-event-card">
                <div className="org-event-poster">
                  <img
                    src={event.poster || event.image || "/DC_poster.jpg"}
                    alt={event.title}
                    onError={(e) => { e.target.src = "/DC_poster.jpg"; }}
                  />
                </div>
                <div className="org-event-body">
                  <h3 className="org-event-title">{event.title}</h3>
                  <p className="org-event-desc">
                    {event.description?.slice(0, 200)}
                    {event.description?.length > 200 ? "…" : ""}
                  </p>
                  <div className="org-event-meta">
                    {event.organizer && (
                      <span className="org-event-badge">{event.organizer}</span>
                    )}
                    <span className={`org-status-dot org-status-${event.status}`}>
                      {event.status === "ongoing" ? "● Ongoing"
                        : event.status === "ended" ? "● Ended"
                        : "● Upcoming"}
                    </span>
                  </div>
                  <div className="org-event-actions">
                    <button
                      className="org-action-btn"
                      onClick={() => navigate(`/competition/${event.id}`)}
                    >
                      View Detail
                    </button>
                    <button
                      className="org-action-btn"
                      onClick={() => alert(`Attendance Check for: ${event.title}`)}
                    >
                      Attendance Check
                    </button>
                    <button
                      className="org-action-btn outline"
                      onClick={() => setAnnouncement(event)}
                    >
                      Announcement
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </main>

      {/* ── ANNOUNCEMENT MODAL ── */}
      {announcement && (
        <div className="org-modal-overlay" onClick={() => setAnnouncement(null)}>
          <div className="org-modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="org-modal-title">📢 Announcement</h3>
            <p className="org-modal-event">{announcement.title}</p>
            <textarea
              className="org-modal-textarea"
              placeholder="Write your announcement here..."
              rows={5}
            />
            <div className="org-modal-actions">
              <button className="org-btn-solid" onClick={() => { alert("Announcement sent!"); setAnnouncement(null); }}>
                Send
              </button>
              <button className="org-btn-outline" onClick={() => setAnnouncement(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default OrganizerDashboard;