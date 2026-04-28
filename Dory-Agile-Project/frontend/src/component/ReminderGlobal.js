import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ReminderGlobal = ({ user }) => {
  const [reminders, setReminders] = useState([]);
  const [triggeredAlarm, setTriggeredAlarm] = useState(null);
  const navigate = useNavigate();
  const lastTriggeredTime = useRef("");

  useEffect(() => {
    if ("Notification" in window && Notification.permission !== "granted" && Notification.permission !== "denied") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'patient') return;

    const fetchReminders = async () => {
      try {
        const userId = user.id || user._id;
        const res = await axios.get(`http://localhost:5000/api/reminders/${userId}`);
        setReminders(res.data.filter(r => r.is_active));
      } catch (err) {}
    };

    fetchReminders();
    const intervalFetch = setInterval(fetchReminders, 60000 * 5); 

    return () => clearInterval(intervalFetch);
  }, [user]);

  useEffect(() => {
    if (reminders.length === 0) return;

    const checkTime = setInterval(() => {
      const now = new Date();
      const currentHour = now.getHours().toString().padStart(2, '0');
      const currentMinute = now.getMinutes().toString().padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      if (lastTriggeredTime.current !== currentTime) {
        reminders.forEach(obat => {
          if (obat.reminder_times.includes(currentTime)) {
            if ("Notification" in window && Notification.permission === "granted") {
              new Notification("Waktunya Minum Obat! 💊", {
                body: `${obat.medicine_name} - ${obat.dosage} (${obat.rules})`,
                icon: "https://cdn-icons-png.flaticon.com/512/2966/2966327.png"
              });
            }
            setTriggeredAlarm(obat);
            lastTriggeredTime.current = currentTime;
          }
        });
      }
    }, 1000);

    return () => clearInterval(checkTime);
  }, [reminders]);

  if (!triggeredAlarm) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="bg-white rounded-4 shadow-lg p-4 p-md-5 text-center" style={{ maxWidth: '400px', width: '100%', animation: 'fadeIn 0.3s ease' }}>
        <div className="mx-auto mb-4 d-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px', backgroundColor: '#e6f5f5', borderRadius: '50%', color: '#0FA39D' }}>
          <i className="fa-solid fa-bell fa-shake fs-1"></i>
        </div>
        <h3 className="fw-bold mb-2">Waktunya Minum Obat!</h3>
        <p className="text-secondary mb-4">Pastikan Anda meminum obat sesuai dosis dan aturan yang berlaku untuk mempercepat penyembuhan.</p>
        
        <div className="bg-light rounded-3 p-3 mb-4 text-start border">
          <h5 className="fw-bold text-dark mb-1">{triggeredAlarm.medicine_name}</h5>
          <p className="mb-1 text-secondary fw-medium">
            <i className="fa-solid fa-prescription-bottle me-2"></i>{triggeredAlarm.dosage}
          </p>
          <p className="mb-0 text-secondary fw-medium">
            <i className="fa-solid fa-clock me-2"></i>{triggeredAlarm.rules}
          </p>
        </div>

        <div className="d-grid gap-2">
          <button className="btn fw-bold text-white py-2 rounded-pill" style={{ backgroundColor: '#0FA39D' }} onClick={() => setTriggeredAlarm(null)}>
            Sudah Diminum
          </button>
          <button className="btn btn-light fw-bold py-2 rounded-pill text-secondary border" onClick={() => { setTriggeredAlarm(null); navigate('/pengingat-obat'); }}>
            Lihat Jadwal
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReminderGlobal;