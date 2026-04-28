import React from "react";
import { useOutletContext } from "react-router-dom";
import "./AdminOverview.css";

const DoctorOverview = () => {
  const { user } = useOutletContext();

  const activeChats = [
    {
      id: 1,
      name: "Siti Aminah",
      time: "10:02 AM",
      msg: "Dok, anak saya demam tinggi...",
      unread: 2,
      status: "online",
    },
    {
      id: 2,
      name: "Budi Santoso",
      time: "09:45 AM",
      msg: "Terima kasih resepnya, Dok.",
      unread: 0,
      status: "offline",
    },
    {
      id: 3,
      name: "Rina Melati",
      time: "09:15 AM",
      msg: "Apakah obat ini aman untuk lambung?",
      unread: 1,
      status: "online",
    },
  ];

  const todaySchedule = [
    {
      id: 1,
      name: "Dina Karmila",
      type: "Video Call",
      time: "11:00 AM",
      status: "Upcoming",
    },
    {
      id: 2,
      name: "Andi Saputra",
      type: "Chat",
      time: "01:30 PM",
      status: "Upcoming",
    },
    {
      id: 3,
      name: "Maya Indah",
      type: "Video Call",
      time: "03:00 PM",
      status: "Upcoming",
    },
  ];

  return (
    <div
      className="flex-grow-1 p-4 p-md-5 main-content bg-nature"
      style={{ maxHeight: "100vh", overflowY: "auto" }}
    >
      <div className="d-flex justify-content-between align-items-center mb-5">
        <div>
          <h2 className="fw-bold mb-1">
            Selamat Pagi, <span style={{ color: "#0FA39D" }}>{user?.profile?.full_name || "Dokter"}!</span>{" "}
            🩺
          </h2>
          <p className="text-secondary mb-0">
            Semoga harimu menyenangkan. Berikut ringkasan aktivitasmu hari ini.
          </p>
        </div>
        <div className="d-flex align-items-center gap-3">
          <div
            className="input-group shadow-sm rounded-pill overflow-hidden bg-white border"
            style={{ width: "300px" }}
          >
            <span className="input-group-text bg-transparent border-0 pe-1">
              <i className="fa-solid fa-magnifying-glass text-muted"></i>
            </span>
            <input
              type="text"
              className="form-control border-0 shadow-none px-2"
              placeholder="Cek rekam medis pasien..."
            />
            <button
              className="btn text-white fw-bold px-3"
              style={{ backgroundColor: "#0FA39D", fontSize: "0.8rem" }}
            >
              Cari
            </button>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="icon-box-soft text-primary bg-primary bg-opacity-10">
                <i className="fa-solid fa-clipboard-check fs-5"></i>
              </div>
              <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3">
                +4 dari kemarin
              </span>
            </div>
            <h3 className="fw-bold mb-0">12</h3>
            <p className="text-secondary small fw-medium mb-0">
              Konsultasi Selesai
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="icon-box-soft text-warning bg-warning bg-opacity-10">
                <i className="fa-solid fa-hourglass-half fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0">5</h3>
            <p className="text-secondary small fw-medium mb-0">
              Pasien Menunggu
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="icon-box-soft text-info bg-info bg-opacity-10">
                <i className="fa-solid fa-clock fs-5"></i>
              </div>
            </div>
            <h3 className="fw-bold mb-0">
              4.5 <span className="fs-6 text-secondary fw-normal">Jam</span>
            </h3>
            <p className="text-secondary small fw-medium mb-0">
              Total Waktu Praktik Hari Ini
            </p>
          </div>
        </div>
        <div className="col-md-3">
          <div
            className="card border-0 shadow-sm rounded-4 p-4 h-100"
            style={{
              background: "linear-gradient(135deg, #0FA39D, #0c8a84)",
              color: "white",
            }}
          >
            <h6 className="fw-bold mb-3">
              <i className="fa-solid fa-toggle-on me-2"></i> Status Praktik
            </h6>
            <div className="d-flex align-items-center justify-content-between mt-auto">
              <h5 className="fw-bold mb-0">ONLINE</h5>
              <div
                className="spinner-grow spinner-grow-sm text-light"
                role="status"
              ></div>
            </div>
            <p className="small opacity-75 mb-0 mt-2">Menerima pasien baru</p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold mb-0">
                <i className="fa-regular fa-calendar me-2 text-info"></i>{" "}
                Jadwal Mendatang
              </h6>
              <button className="btn btn-sm btn-light fw-bold text-secondary rounded-pill px-3">
                Lihat Semua
              </button>
            </div>

            <div className="d-flex flex-column gap-3">
              {todaySchedule.map((sched) => (
                <div
                  key={sched.id}
                  className="d-flex align-items-center justify-content-between p-3 rounded-4 border bg-white shadow-sm"
                  style={{ transition: "transform 0.2s" }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div
                      className="bg-light rounded-circle d-flex justify-content-center align-items-center text-secondary fw-bold"
                      style={{ width: "45px", height: "45px" }}
                    >
                      {sched.name.charAt(0)}
                    </div>
                    <div>
                      <h6 className="fw-bold mb-0 small">{sched.name}</h6>
                      <small className="text-secondary">
                        <i
                          className={`fa-solid ${sched.type === "Video Call" ? "fa-video" : "fa-message"} me-1`}
                        ></i>{" "}
                        {sched.type}
                      </small>
                    </div>
                  </div>
                  <div className="text-end">
                    <h6 className="fw-bold mb-1 small text-dark">
                      {sched.time}
                    </h6>
                    <span className="badge bg-primary bg-opacity-10 text-primary rounded-pill">
                      {sched.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h6 className="fw-bold mb-0">
                <i
                  className="fa-regular fa-comments me-2"
                  style={{ color: "#0FA39D" }}
                ></i>{" "}
                Pesan Masuk
              </h6>
              <span className="badge bg-danger rounded-pill">3 Baru</span>
            </div>

            <div className="list-group list-group-flush border-top pt-2">
              {activeChats.map((chat) => (
                <div
                  key={chat.id}
                  className="list-group-item list-group-item-action border-0 px-2 py-3 rounded-3 mb-1"
                  style={{ cursor: "pointer" }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className="position-relative">
                      <img
                        src={`https://ui-avatars.com/api/?name=${chat.name}&background=random`}
                        alt={chat.name}
                        className="rounded-circle"
                        style={{ width: "45px", height: "45px" }}
                      />
                      <span
                        className={`position-absolute bottom-0 end-0 p-1 border border-white rounded-circle ${chat.status === "online" ? "bg-success" : "bg-secondary"}`}
                        style={{ width: "12px", height: "12px" }}
                      ></span>
                    </div>
                    <div className="flex-grow-1 min-w-0">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <h6 className="fw-bold mb-0 small text-truncate">
                          {chat.name}
                        </h6>
                        <small
                          className="text-muted"
                          style={{ fontSize: "0.7rem" }}
                        >
                          {chat.time}
                        </small>
                      </div>
                      <div className="d-flex justify-content-between align-items-center">
                        <p
                          className={`mb-0 small text-truncate ${chat.unread > 0 ? "text-dark fw-bold" : "text-secondary"}`}
                          style={{ maxWidth: "180px" }}
                        >
                          {chat.msg}
                        </p>
                        {chat.unread > 0 && (
                          <span
                            className="badge bg-danger rounded-pill"
                            style={{ fontSize: "0.65rem" }}
                          >
                            {chat.unread}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="btn w-100 mt-auto rounded-pill fw-bold text-white shadow-sm py-2"
              style={{ backgroundColor: "#0FA39D" }}
            >
              Buka Panel Chat <i className="fa-solid fa-arrow-right ms-2"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorOverview;