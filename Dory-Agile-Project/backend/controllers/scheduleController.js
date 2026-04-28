import { Schedule, Doctor } from '../models/index.js';

export const getDoctorSchedules = async (req, res) => {
  try {
    const { userId } = req.params;
    const doctor = await Doctor.findOne({ where: { user_id: userId } });
    
    if (!doctor) return res.status(404).json({ message: "Dokter tidak ditemukan" });

    const schedules = await Schedule.findAll({
      where: { doctor_id: doctor.id }
    });

    res.json({ doctorId: doctor.id, schedules });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addSchedule = async (req, res) => {
  try {
    const { doctor_id, hari, jam_mulai, jam_selesai, kuota_pasien } = req.body;
    
    const newSchedule = await Schedule.create({
      doctor_id,
      hari,
      jam_mulai,
      jam_selesai,
      kuota_pasien,
      status: 'Aktif'
    });

    res.status(201).json({ message: "Jadwal berhasil ditambahkan", schedule: newSchedule });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { hari, jam_mulai, jam_selesai, kuota_pasien, status } = req.body;

    const schedule = await Schedule.findByPk(id);
    if (!schedule) return res.status(404).json({ message: "Jadwal tidak ditemukan" });

    await schedule.update({ hari, jam_mulai, jam_selesai, kuota_pasien, status });

    res.json({ message: "Jadwal berhasil diperbarui", schedule });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const schedule = await Schedule.findByPk(id);
    
    if (!schedule) return res.status(404).json({ message: "Jadwal tidak ditemukan" });

    await schedule.destroy();
    res.json({ message: "Jadwal berhasil dihapus" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleScheduleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const schedule = await Schedule.findByPk(id);
    
    if (!schedule) return res.status(404).json({ message: "Jadwal tidak ditemukan" });

    const newStatus = schedule.status === 'Aktif' ? 'Libur' : 'Aktif';
    await schedule.update({ status: newStatus });

    res.json({ message: `Status jadwal diubah menjadi ${newStatus}`, status: newStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};