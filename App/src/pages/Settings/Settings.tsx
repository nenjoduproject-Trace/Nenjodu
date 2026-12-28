import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faClock } from "@fortawesome/free-regular-svg-icons";
import {
  DEFAULT_PRAYER_TIMES,
  getPrayerTimes,
  PRAYER_TIME_FIELDS,
  savePrayerTimes,
  type PrayerTimes,
} from "../../services/prayerTimeService";

export default function Settings() {
  const [selectedSetting, setSelectedSetting] = useState<"prayer-timing" | null>(null);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes>(getPrayerTimes);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaveMessage("");
    setSaveError("");

    try {
      savePrayerTimes(prayerTimes);
      setSaveMessage("Prayer times saved.");
    } catch (error) {
      console.error("Prayer times could not be saved.", error);
      setSaveError("Unable to save prayer times. Please try again.");
    }
  }

  function handleReset() {
    setSaveMessage("");
    setSaveError("");

    try {
      savePrayerTimes(DEFAULT_PRAYER_TIMES);
      setPrayerTimes({ ...DEFAULT_PRAYER_TIMES });
      setSaveMessage("Default prayer times restored.");
    } catch (error) {
      console.error("Default prayer times could not be restored.", error);
      setSaveError("Unable to restore the default prayer times.");
    }
  }

  return (
    <div className="page settings-page">
      {selectedSetting === null ? (
        <>
          <div className="page-heading">
            <span className="section-label">Settings</span>
            <h1>Settings</h1>
            <p>Choose a setting to manage.</p>
          </div>

          <div className="settings-cards-grid">
            <button
              type="button"
              className="settings-option-card"
              onClick={() => setSelectedSetting("prayer-timing")}
            >
              <span className="settings-option-icon">
                <FontAwesomeIcon icon={faClock} aria-hidden="true" />
              </span>
              <strong>Prayer Timing</strong>
              <small>Manage your prayer tracker schedule.</small>
            </button>
          </div>
        </>
      ) : (
        <>
          <button
            type="button"
            className="settings-back-button"
            onClick={() => setSelectedSetting(null)}
          >
            All settings
          </button>

          <div className="page-heading">
            <span className="section-label">Settings</span>
            <h1>Settings</h1>
            <p>Manage your prayer tracker schedule.</p>
          </div>

          <section className="settings-prayer-card" aria-labelledby="prayer-times-title">
            <div className="settings-prayer-heading">
              <div>
                <h2 id="prayer-times-title">Prayer Tracker</h2>
                <p>Set the prayer times used by your Home tracker.</p>
              </div>
            </div>

            <form className="settings-prayer-form" onSubmit={handleSave}>
              <div className="settings-prayer-fields">
                {PRAYER_TIME_FIELDS.map(({ key, label }) => (
                  <label className="settings-prayer-time-row" htmlFor={`prayer-time-${key}`} key={key}>
                    <span>{label}</span>
                    <input
                      id={`prayer-time-${key}`}
                      name={key}
                      type="time"
                      required
                      value={prayerTimes[key]}
                      onChange={(event) => {
                        setPrayerTimes((current) => ({
                          ...current,
                          [key]: event.target.value,
                        }));
                        setSaveMessage("");
                        setSaveError("");
                      }}
                    />
                  </label>
                ))}
              </div>

              <div className="settings-prayer-actions">
                <button type="submit" className="primary-btn">Save prayer times</button>
                <button type="button" className="secondary-btn" onClick={handleReset}>
                  Restore defaults
                </button>
              </div>

              {saveMessage && <p className="settings-save-message" role="status">{saveMessage}</p>}
              {saveError && <p className="settings-save-error" role="alert">{saveError}</p>}
            </form>
          </section>
        </>
      )}
    </div>
  );
}
