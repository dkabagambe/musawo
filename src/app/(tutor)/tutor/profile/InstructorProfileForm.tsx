"use client";

import { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";

interface Props {
  userId: string;
  initialName: string;
  initialPhone: string;
  initialBio: string;
  initialTheme: string;
  email: string;
  totpEnabled: boolean;
}

interface NotificationPref {
  id: string;
  channel: string;
  type: string;
  enabled: boolean;
}

export default function InstructorProfileForm({
  initialName,
  initialPhone,
  initialBio,
  initialTheme,
  email,
}: Props) {
  const [name] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [bio, setBio] = useState(initialBio);
  const [theme, setTheme] = useState(initialTheme);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showOldPw, setShowOldPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [pwSaving, setPwSaving] = useState(false);

  const [notifPrefs, setNotifPrefs] = useState<NotificationPref[]>([]);
  const [notifLoading, setNotifLoading] = useState(true);

  // Fetch notification preferences
  useEffect(() => {
    fetch("/api/profile/notifications")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data: { preferences: NotificationPref[] }) => {
        setNotifPrefs(data.preferences);
      })
      .catch(() => {
        setNotifPrefs([]);
      })
      .finally(() => {
        setNotifLoading(false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErr("");
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim() || undefined,
          bio: bio.trim() || undefined,
          themePreference: theme,
        }),
      });
      const data = await res.json();
      if (!res.ok) setErr(data.error ?? "Save failed.");
      else setMsg("Profile updated successfully.");
    } catch {
      setErr("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePwChange(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg("");
    setPwErr("");
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwErr("Passwords do not match.");
      return;
    }
    if (pwForm.newPassword.length < 8) {
      setPwErr("Password must be at least 8 characters.");
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          oldPassword: pwForm.oldPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) setPwErr(data.error ?? "Password change failed.");
      else {
        setPwMsg("Password changed successfully.");
        setPwForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
      }
    } catch {
      setPwErr("Network error.");
    } finally {
      setPwSaving(false);
    }
  }

  async function toggleNotificationPref(id: string, enabled: boolean) {
    try {
      const res = await fetch("/api/profile/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, enabled }),
      });
      if (res.ok) {
        setNotifPrefs((prefs) =>
          prefs.map((p) => (p.id === id ? { ...p, enabled } : p))
        );
      }
    } catch {
      // Silent fail
    }
  }

  return (
    <div className="profile-forms-wrapper">
      {/* Personal Information Card */}
      <div className="profile-info-card">
        <h2 className="profile-card-title">Personal Information</h2>
        <form onSubmit={handleSave} className="profile-form-grid">
          <div className="profile-form-group">
            <label className="profile-form-label">Full Name</label>
            <input
              className="profile-form-input profile-input-disabled"
              value={name}
              disabled
              readOnly
            />
            <p className="profile-form-hint">Contact Admin to change your name</p>
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">Email Address</label>
            <input
              className="profile-form-input profile-input-disabled"
              value={email}
              disabled
              readOnly
            />
            <p className="profile-form-hint">Your institutional email</p>
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">Phone Number</label>
            <input
              className="profile-form-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+256..."
            />
            <p className="profile-form-hint">For important communications</p>
          </div>
          <div className="profile-form-group profile-form-group-full">
            <label className="profile-form-label">Short Bio</label>
            <textarea
              className="profile-form-textarea"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              maxLength={500}
              placeholder="Tell students a bit about yourself and your teaching approach..."
              rows={4}
            />
            <p className="profile-form-hint">
              {bio.length}/500 characters
            </p>
          </div>
          {msg && <div className="profile-success-message">{msg}</div>}
          {err && <div className="profile-error-message">{err}</div>}
          <div className="profile-form-actions">
            <button
              type="submit"
              disabled={saving}
              className="profile-btn-primary"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* Preferences Card */}
      <div className="profile-info-card">
        <h2 className="profile-card-title">Preferences</h2>
        <div className="profile-form-grid">
          <div className="profile-form-group">
            <label className="profile-form-label">Theme</label>
            <select
              className="profile-form-input"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="system">System Default</option>
              <option value="light">Light Mode</option>
              <option value="dark">Dark Mode</option>
            </select>
            <p className="profile-form-hint">Choose your preferred appearance</p>
          </div>

          <div className="profile-form-group profile-form-group-full">
            <label className="profile-form-label">Notifications</label>
            {notifLoading ? (
              <p className="profile-form-hint">Loading preferences...</p>
            ) : notifPrefs.length === 0 ? (
              <p className="profile-form-hint">
                No notification preferences configured.
              </p>
            ) : (
              <div className="profile-notif-list">
                {notifPrefs.map((pref) => (
                  <label
                    key={pref.id}
                    className="profile-notif-item"
                  >
                    <input
                      type="checkbox"
                      checked={pref.enabled}
                      onChange={(e) =>
                        toggleNotificationPref(pref.id, e.target.checked)
                      }
                      className="profile-checkbox"
                    />
                    <span className="profile-notif-label">
                      {pref.type.replace(/_/g, " ")} ({pref.channel})
                    </span>
                  </label>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Security Card */}
      <div className="profile-info-card">
        <h2 className="profile-card-title">Security</h2>
        <form onSubmit={handlePwChange} className="profile-form-grid">
          <div className="profile-form-group profile-form-group-full">
            <label className="profile-form-label">Current Password</label>
            <div className="profile-password-wrapper">
              <input
                className="profile-form-input"
                type={showOldPw ? "text" : "password"}
                autoComplete="current-password"
                value={pwForm.oldPassword}
                onChange={(e) =>
                  setPwForm((f) => ({ ...f, oldPassword: e.target.value }))
                }
                required
              />
              <button
                type="button"
                onClick={() => setShowOldPw(!showOldPw)}
                className="profile-password-toggle"
              >
                {showOldPw ? (
                  <EyeOff className="profile-eye-icon" />
                ) : (
                  <Eye className="profile-eye-icon" />
                )}
              </button>
            </div>
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">New Password</label>
            <div className="profile-password-wrapper">
              <input
                className="profile-form-input"
                type={showNewPw ? "text" : "password"}
                autoComplete="new-password"
                value={pwForm.newPassword}
                onChange={(e) =>
                  setPwForm((f) => ({ ...f, newPassword: e.target.value }))
                }
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowNewPw(!showNewPw)}
                className="profile-password-toggle"
              >
                {showNewPw ? (
                  <EyeOff className="profile-eye-icon" />
                ) : (
                  <Eye className="profile-eye-icon" />
                )}
              </button>
            </div>
            <p className="profile-form-hint">At least 8 characters</p>
          </div>
          <div className="profile-form-group">
            <label className="profile-form-label">Confirm New Password</label>
            <div className="profile-password-wrapper">
              <input
                className="profile-form-input"
                type={showConfirmPw ? "text" : "password"}
                autoComplete="new-password"
                value={pwForm.confirmPassword}
                onChange={(e) =>
                  setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))
                }
                required
                minLength={8}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPw(!showConfirmPw)}
                className="profile-password-toggle"
              >
                {showConfirmPw ? (
                  <EyeOff className="profile-eye-icon" />
                ) : (
                  <Eye className="profile-eye-icon" />
                )}
              </button>
            </div>
          </div>
          {pwMsg && <div className="profile-success-message">{pwMsg}</div>}
          {pwErr && <div className="profile-error-message">{pwErr}</div>}
          <div className="profile-form-actions">
            <button
              type="submit"
              disabled={pwSaving}
              className="profile-btn-secondary"
            >
              {pwSaving ? "Updating..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
