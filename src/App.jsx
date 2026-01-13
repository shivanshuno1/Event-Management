import { useState, useEffect } from "react";
import "./App.css";

function App() {
  // === PROFILES ===
  const [profiles, setProfiles] = useState([
    { id: 1, name: "anuj", timezone: "ET" },
    { id: 2, name: "alpha", timezone: "ET" },
    { id: 3, name: "beta", timezone: "IST" },
  ]);
  
  const [currentUser, setCurrentUser] = useState(1);
  const [newProfileName, setNewProfileName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Multi-select profiles for event
  const [selectedProfiles, setSelectedProfiles] = useState([]);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [timezone, setTimezone] = useState("IST");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("09:00");

  // === EVENTS ===
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedEventLogs, setSelectedEventLogs] = useState([]);

  // Filter profiles based on search
  const filteredProfiles = profiles.filter(profile =>
    profile.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Toggle profile selection
  const toggleProfileSelection = (profileId) => {
    setSelectedProfiles(prev => {
      if (prev.includes(profileId)) {
        return prev.filter(id => id !== profileId);
      } else {
        return [...prev, profileId];
      }
    });
  };

  // Add new profile
  const addProfile = () => {
    if (!newProfileName.trim()) return;
    
    const newProfile = {
      id: profiles.length + 1,
      name: newProfileName.trim(),
      timezone: "ET"
    };
    
    setProfiles([...profiles, newProfile]);
    setNewProfileName("");
    setSelectedProfiles(prev => [...prev, newProfile.id]);
  };

  // Create event
  const createEvent = () => {
    if (selectedProfiles.length === 0) {
      alert("Select at least one profile");
      return;
    }
    
    if (!startDate || !endDate) {
      alert("Please select start and end dates");
      return;
    }

    // Create dates
    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (end < start) {
      alert("End time cannot be before start time");
      return;
    }

    const newEvent = {
      id: Date.now(),
      profiles: [...selectedProfiles],
      timezone,
      start,
      end,
      createdAt: new Date(),
      updatedAt: new Date(),
      logs: []
    };

    setEvents([...events, newEvent]);

    // Reset form
    setSelectedProfiles([]);
    setStartDate("");
    setStartTime("09:00");
    setEndDate("");
    setEndTime("09:00");
    setTimezone("IST");
  };

  // Open edit modal
  const openEditModal = (event) => {
    setEditingEvent(event);
    setShowEditModal(true);
  };

  // View logs
  const viewLogs = (event) => {
    setSelectedEventLogs(event.logs || []);
    setShowLogsModal(true);
  };

  // Update event
  const updateEvent = () => {
    if (!editingEvent) return;

    const start = new Date(`${startDate}T${startTime}`);
    const end = new Date(`${endDate}T${endTime}`);

    if (end < start) {
      alert("End time cannot be before start time");
      return;
    }

    // Create log entry for the change
    const logEntry = {
      timestamp: new Date(),
      changedBy: currentUser,
      changes: {
        profiles: {
          previous: [...editingEvent.profiles],
          updated: [...selectedProfiles]
        },
        timezone: {
          previous: editingEvent.timezone,
          updated: timezone
        },
        start: {
          previous: editingEvent.start,
          updated: start
        },
        end: {
          previous: editingEvent.end,
          updated: end
        }
      }
    };

    setEvents(events.map(ev => 
      ev.id === editingEvent.id 
        ? { 
            ...ev, 
            start, 
            end, 
            profiles: [...selectedProfiles],
            timezone,
            updatedAt: new Date(),
            logs: [...(ev.logs || []), logEntry]
          }
        : ev
    ));

    // Close modal and reset
    setShowEditModal(false);
    setEditingEvent(null);
    setSelectedProfiles([]);
    setStartDate("");
    setStartTime("09:00");
    setEndDate("");
    setEndTime("09:00");
    setTimezone("IST");
  };

  // Format date for display
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Format time for display
  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).toLowerCase();
  };

  // Format date and time together
  const formatDateTime = (date) => {
    return `${formatDate(date)} • ${formatTime(date)}`;
  };

  // Format date for input (YYYY-MM-DD)
  const formatDateForInput = (date) => {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Format time for input (HH:MM)
  const formatTimeForInput = (date) => {
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  // Get profile name by ID
  const getProfileName = (id) => {
    return profiles.find(p => p.id === id)?.name || 'Unknown';
  };

  // Initialize form for editing
  useEffect(() => {
    if (editingEvent) {
      setSelectedProfiles([...editingEvent.profiles]);
      setTimezone(editingEvent.timezone);
      setStartDate(formatDateForInput(editingEvent.start));
      setStartTime(formatTimeForInput(editingEvent.start));
      setEndDate(formatDateForInput(editingEvent.end));
      setEndTime(formatTimeForInput(editingEvent.end));
    }
  }, [editingEvent]);

  // Get events for current user
  const userEvents = events.filter(ev => ev.profiles.includes(currentUser));

  return (
    <div className="app">
      {/* HEADER */}
      <div className="header">
        <div>
          <h1 className="heading">Event Management</h1>
          <p className="subheading">
            Create and manage events across multiple timezones
          </p>
        </div>
        <div className="user-profile">
          <select
            className="user-select"
            value={currentUser}
            onChange={(e) => setCurrentUser(Number(e.target.value))}
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="main-container">
        {/* LEFT COLUMN: Create Event */}
        <div className="create-event-section">
          <div className="section-header">
            <h2>Create Event</h2>
          </div>

          {/* Profiles Selection */}
          <div className="form-group">
            <label className="form-label">Profiles</label>
            <div className="profiles-selector">
              <div 
                className="profiles-trigger"
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              >
                {selectedProfiles.length === 0 ? (
                  <span className="placeholder">Select profiles...</span>
                ) : (
                  <span className="selected-count">
                    {selectedProfiles.length} profile{selectedProfiles.length !== 1 ? 's' : ''} selected
                  </span>
                )}
                <span className="dropdown-arrow">▾</span>
              </div>
              
              {showProfileDropdown && (
                <div className="profiles-dropdown">
                  <div className="search-bar">
                    <input
                      type="text"
                      placeholder="Search profiles..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="search-input"
                    />
                  </div>
                  
                  <div className="profiles-list">
                    {filteredProfiles.map((profile) => (
                      <div 
                        key={profile.id}
                        className={`profile-option ${selectedProfiles.includes(profile.id) ? 'selected' : ''}`}
                        onClick={() => toggleProfileSelection(profile.id)}
                      >
                        <div className="profile-checkbox">
                          {selectedProfiles.includes(profile.id) && (
                            <div className="checkmark">✓</div>
                          )}
                        </div>
                        <span className="profile-name">{profile.name}</span>
                      </div>
                    ))}
                    
                    {/* Add Profile Option */}
                    <div className="add-profile-option">
                      <input
                        type="text"
                        placeholder="Add Profile"
                        value={newProfileName}
                        onChange={(e) => setNewProfileName(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addProfile()}
                        className="add-profile-input"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button 
                        className="add-profile-btn"
                        onClick={addProfile}
                        disabled={!newProfileName.trim()}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Timezone Selection */}
          <div className="form-group">
            <label className="form-label">Timezone</label>
            <div className="select-wrapper">
              <select 
                value={timezone} 
                onChange={(e) => setTimezone(e.target.value)}
                className="select-input"
              >
                <option value="ET">Eastern Time (ET)</option>
                <option value="IST">India Standard Time (IST)</option>
                <option value="PT">Pacific Time (PT)</option>
              </select>
              <span className="select-arrow">▾</span>
            </div>
          </div>

          {/* Start Date & Time */}
          <div className="form-group">
            <label className="form-label">Start Date & Time</label>
            <div className="datetime-group">
              <div className="date-input-wrapper">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="date-input"
                  placeholder="mm/dd/yyyy"
                />
                <span className="calendar-icon">📅</span>
              </div>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="time-input"
              />
            </div>
          </div>

          {/* End Date & Time */}
          <div className="form-group">
            <label className="form-label">End Date & Time</label>
            <div className="datetime-group">
              <div className="date-input-wrapper">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="date-input"
                  placeholder="mm/dd/yyyy"
                />
                <span className="calendar-icon">📅</span>
              </div>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="time-input"
              />
            </div>
          </div>

          {/* Create Event Button */}
          <button className="create-event-btn" onClick={createEvent}>
            Create Event
          </button>
        </div>

        {/* RIGHT COLUMN: Events */}
        <div className="events-section">
          <div className="section-header">
            <h2>Events</h2>
            <div className="timezone-selector">
              <label>View in Timezone</label>
              <div className="select-wrapper">
                <select 
                  value={profiles.find(p => p.id === currentUser)?.timezone || 'PT'}
                  onChange={(e) => {
                    setProfiles(profiles.map(p => 
                      p.id === currentUser ? { ...p, timezone: e.target.value } : p
                    ));
                  }}
                  className="select-input"
                >
                  <option value="ET">Eastern Time (ET)</option>
                  <option value="IST">India Standard Time (IST)</option>
                  <option value="PT">Pacific Time (PT)</option>
                </select>
                <span className="select-arrow">▾</span>
              </div>
            </div>
          </div>

          {/* Events List */}
          <div className="events-list">
            {userEvents.length === 0 ? (
              <div className="no-events">
                <div className="no-events-icon">📅</div>
                <p className="no-events-text">No events found</p>
              </div>
            ) : (
              userEvents.map((event) => (
                <div key={event.id} className="event-card">
                  <div className="event-header">
                    <h3 className="event-title">
                      Event with {event.profiles.length} participant{event.profiles.length !== 1 ? 's' : ''}
                    </h3>
                    <div className="event-timezone">
                      {event.timezone === 'ET' ? 'Eastern Time' : 
                       event.timezone === 'IST' ? 'India Standard Time' : 
                       'Pacific Time'}
                    </div>
                  </div>
                  
                  <div className="event-details">
                    <div className="event-time">
                      <div className="time-row">
                        <span className="time-label">Start</span>
                        <span className="time-value">
                          {formatDate(event.start)} • {formatTime(event.start)}
                        </span>
                      </div>
                      <div className="time-row">
                        <span className="time-label">End</span>
                        <span className="time-value">
                          {formatDate(event.end)} • {formatTime(event.end)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="event-participants">
                      <span className="participants-label">Participants:</span>
                      <ul className="participants-list">
                        {event.profiles.map(profileId => {
                          const profile = profiles.find(p => p.id === profileId);
                          return (
                            <li key={profileId} className="participant-item">
                              {profile?.name}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="event-footer">
                    <div className="event-meta">
                      Created {formatDate(event.createdAt)} • Updated {formatDate(event.updatedAt)}
                    </div>
                    <div className="event-actions">
                      <button 
                        className="edit-btn"
                        onClick={() => openEditModal(event)}
                      >
                        Edit
                      </button>
                      {(event.logs && event.logs.length > 0) && (
                        <button 
                          className="logs-btn"
                          onClick={() => viewLogs(event)}
                        >
                          View Logs ({event.logs.length})
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {showEditModal && editingEvent && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Event</h2>
              <button 
                className="close-btn" 
                onClick={() => {
                  setShowEditModal(false);
                  setEditingEvent(null);
                  setSelectedProfiles([]);
                  setStartDate("");
                  setStartTime("09:00");
                  setEndDate("");
                  setEndTime("09:00");
                  setTimezone("IST");
                }}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              {/* Profiles Selection */}
              <div className="form-group">
                <label className="form-label">Profiles</label>
                <div className="profiles-selector">
                  <div 
                    className="profiles-trigger"
                    onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                  >
                    {selectedProfiles.length === 0 ? (
                      <span className="placeholder">Select profiles...</span>
                    ) : (
                      <span className="selected-count">
                        {selectedProfiles.length} profile{selectedProfiles.length !== 1 ? 's' : ''} selected
                      </span>
                    )}
                    <span className="dropdown-arrow">▾</span>
                  </div>
                  
                  {showProfileDropdown && (
                    <div className="profiles-dropdown">
                      <div className="search-bar">
                        <input
                          type="text"
                          placeholder="Search profiles..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="search-input"
                        />
                      </div>
                      
                      <div className="profiles-list">
                        {filteredProfiles.map((profile) => (
                          <div 
                            key={profile.id}
                            className={`profile-option ${selectedProfiles.includes(profile.id) ? 'selected' : ''}`}
                            onClick={() => toggleProfileSelection(profile.id)}
                          >
                            <div className="profile-checkbox">
                              {selectedProfiles.includes(profile.id) && (
                                <div className="checkmark">✓</div>
                              )}
                            </div>
                            <span className="profile-name">{profile.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Timezone Selection */}
              <div className="form-group">
                <label className="form-label">Timezone</label>
                <div className="select-wrapper">
                  <select 
                    value={timezone} 
                    onChange={(e) => setTimezone(e.target.value)}
                    className="select-input"
                  >
                    <option value="ET">Eastern Time (ET)</option>
                    <option value="IST">India Standard Time (IST)</option>
                    <option value="PT">Pacific Time (PT)</option>
                  </select>
                  <span className="select-arrow">▾</span>
                </div>
              </div>

              {/* Start Date & Time */}
              <div className="form-group">
                <label className="form-label">Start Date & Time</label>
                <div className="datetime-group">
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="date-input"
                      placeholder="mm/dd/yyyy"
                    />
                    <span className="calendar-icon">📅</span>
                  </div>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="time-input"
                  />
                </div>
              </div>

              {/* End Date & Time */}
              <div className="form-group">
                <label className="form-label">End Date & Time</label>
                <div className="datetime-group">
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="date-input"
                      placeholder="mm/dd/yyyy"
                    />
                    <span className="calendar-icon">📅</span>
                  </div>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="time-input"
                  />
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <button 
                className="cancel-btn"
                onClick={() => {
                  setShowEditModal(false);
                  setEditingEvent(null);
                  setSelectedProfiles([]);
                  setStartDate("");
                  setStartTime("09:00");
                  setEndDate("");
                  setEndTime("09:00");
                  setTimezone("IST");
                }}
              >
                Cancel
              </button>
              <button 
                className="save-btn"
                onClick={updateEvent}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGS MODAL */}
      {showLogsModal && (
        <div className="modal-overlay" onClick={() => setShowLogsModal(false)}>
          <div className="modal-content logs-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Event Update Logs</h2>
              <button 
                className="close-btn" 
                onClick={() => setShowLogsModal(false)}
              >
                ×
              </button>
            </div>
            
            <div className="logs-content">
              {selectedEventLogs.length === 0 ? (
                <div className="no-logs">
                  <div className="no-logs-icon">📝</div>
                  <p className="no-logs-text">No update logs found</p>
                  <p className="no-logs-subtext">Edit the event to see change logs here</p>
                </div>
              ) : (
                <div className="logs-list">
                  {selectedEventLogs.map((log, index) => (
                    <div key={index} className="log-entry">
                      <div className="log-header">
                        <span className="log-number">Update #{selectedEventLogs.length - index}</span>
                        <span className="log-timestamp">
                          {formatDateTime(log.timestamp)}
                        </span>
                      </div>
                      
                      <div className="log-changed-by">
                        Changed by: <strong>{getProfileName(log.changedBy)}</strong>
                      </div>
                      
                      <div className="log-changes">
                        {/* Profiles Changes */}
                        {log.changes.profiles.previous.length !== log.changes.profiles.updated.length || 
                         !log.changes.profiles.previous.every((val, idx) => val === log.changes.profiles.updated[idx]) ? (
                          <div className="change-section">
                            <h4>Profiles</h4>
                            <div className="change-details">
                              <div className="change-before">
                                <span className="change-label">Before:</span>
                                <span className="change-value">
                                  {log.changes.profiles.previous.map(id => getProfileName(id)).join(', ')}
                                </span>
                              </div>
                              <div className="change-after">
                                <span className="change-label">After:</span>
                                <span className="change-value">
                                  {log.changes.profiles.updated.map(id => getProfileName(id)).join(', ')}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {/* Timezone Changes */}
                        {log.changes.timezone.previous !== log.changes.timezone.updated ? (
                          <div className="change-section">
                            <h4>Timezone</h4>
                            <div className="change-details">
                              <div className="change-before">
                                <span className="change-label">Before:</span>
                                <span className="change-value">
                                  {log.changes.timezone.previous === 'ET' ? 'Eastern Time' : 
                                   log.changes.timezone.previous === 'IST' ? 'India Standard Time' : 
                                   'Pacific Time'}
                                </span>
                              </div>
                              <div className="change-after">
                                <span className="change-label">After:</span>
                                <span className="change-value">
                                  {log.changes.timezone.updated === 'ET' ? 'Eastern Time' : 
                                   log.changes.timezone.updated === 'IST' ? 'India Standard Time' : 
                                   'Pacific Time'}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {/* Start Time Changes */}
                        {new Date(log.changes.start.previous).getTime() !== new Date(log.changes.start.updated).getTime() ? (
                          <div className="change-section">
                            <h4>Start Time</h4>
                            <div className="change-details">
                              <div className="change-before">
                                <span className="change-label">Before:</span>
                                <span className="change-value">
                                  {formatDateTime(log.changes.start.previous)}
                                </span>
                              </div>
                              <div className="change-after">
                                <span className="change-label">After:</span>
                                <span className="change-value">
                                  {formatDateTime(log.changes.start.updated)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : null}

                        {/* End Time Changes */}
                        {new Date(log.changes.end.previous).getTime() !== new Date(log.changes.end.updated).getTime() ? (
                          <div className="change-section">
                            <h4>End Time</h4>
                            <div className="change-details">
                              <div className="change-before">
                                <span className="change-label">Before:</span>
                                <span className="change-value">
                                  {formatDateTime(log.changes.end.previous)}
                                </span>
                              </div>
                              <div className="change-after">
                                <span className="change-label">After:</span>
                                <span className="change-value">
                                  {formatDateTime(log.changes.end.updated)}
                                </span>
                              </div>
                            </div>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;