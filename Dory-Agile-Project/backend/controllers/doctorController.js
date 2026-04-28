import { Doctor, Specialization, Consultation, Patient, Schedule, DoctorWithdrawal, Hospital, DoctorEducation, sequelize } from '../models/index.js';
import { Op } from 'sequelize';

const checkOnlineStatus = (schedules) => {
  const now = new Date();
  const options = { timeZone: 'Asia/Jakarta', weekday: 'long', hour: '2-digit', minute: '2-digit', hour12: false };
  const formatter = new Intl.DateTimeFormat('id-ID', options);
  const parts = formatter.formatToParts(now);
  
  let currentDay = '';
  let currentHour = 0;
  let currentMinute = 0;

  parts.forEach(p => {
    if (p.type === 'weekday') currentDay = p.value;
    if (p.type === 'hour') currentHour = parseInt(p.value, 10);
    if (p.type === 'minute') currentMinute = parseInt(p.value, 10);
  });

  const dayMap = { 'Minggu': 'Minggu', 'Senin': 'Senin', 'Selasa': 'Selasa', 'Rabu': 'Rabu', 'Kamis': 'Kamis', 'Jumat': 'Jumat', 'Sabtu': 'Sabtu' };
  const mappedDay = dayMap[currentDay] || currentDay;
  const currentTimeInt = currentHour * 60 + currentMinute;

  let is_online = false;
  let next_available = null;

  const dayOrder = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
  const currentDayIdx = dayOrder.indexOf(mappedDay);

  if (schedules && schedules.length > 0) {
    for (const sched of schedules) {
      if (sched.status === 'Aktif' && sched.hari === mappedDay) {
        const [startH, startM] = sched.jam_mulai.split(':').map(Number);
        const [endH, endM] = sched.jam_selesai.split(':').map(Number);
        const startInt = startH * 60 + startM;
        const endInt = endH * 60 + endM;

        if (currentTimeInt >= startInt && currentTimeInt <= endInt) {
          is_online = true;
          break;
        }
      }
    }

    if (!is_online) {
      let minDiff = Infinity;
      for (const sched of schedules) {
        if (sched.status !== 'Aktif') continue;
        let schedDayIdx = dayOrder.indexOf(sched.hari);
        let daysAhead = schedDayIdx - currentDayIdx;
        if (daysAhead < 0) daysAhead += 7;

        const [startH, startM] = sched.jam_mulai.split(':').map(Number);
        const startInt = startH * 60 + startM;

        if (daysAhead === 0 && startInt <= currentTimeInt) {
          daysAhead += 7;
        }

        const totalMinutesAhead = (daysAhead * 24 * 60) + (startInt - currentTimeInt);
        if (totalMinutesAhead < minDiff) {
          minDiff = totalMinutesAhead;
          next_available = `${sched.hari}, ${sched.jam_mulai.substring(0, 5)}`;
        }
      }
    }
  }

  return { is_online, next_available };
};

export const getAllDoctors = async (req, res) => {
  try {
    const { search, specialization } = req.query;
    let whereCondition = { status: 'active' };

    if (search) {
      whereCondition.full_name = { [Op.like]: `%${search}%` };
    }

    let includeCondition = [
      { model: Specialization, attributes: ['name'] },
      { model: Schedule, attributes: ['hari', 'jam_mulai', 'jam_selesai', 'status'] }
    ];

    if (specialization && specialization !== 'Semua') {
      includeCondition[0].where = { name: specialization };
    }

    const doctorsData = await Doctor.findAll({
      where: whereCondition,
      include: includeCondition,
      attributes: {
        include: [
          [sequelize.literal(`(SELECT AVG(rating) FROM consultations WHERE consultations.doctor_id = Doctor.id AND status = 'completed' AND rating IS NOT NULL)`), 'rating_avg'],
          [sequelize.literal(`(SELECT COUNT(*) FROM consultations WHERE consultations.doctor_id = Doctor.id AND status = 'completed' AND rating IS NOT NULL)`), 'review_count']
        ]
      }
    });

    const doctors = doctorsData.map(doc => {
      const docJson = doc.toJSON();
      const statusObj = checkOnlineStatus(docJson.Schedules);
      return { ...docJson, ...statusObj };
    });

    doctors.sort((a, b) => {
      if (a.is_online === b.is_online) return 0;
      return a.is_online ? -1 : 1;
    });

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;
    const doctorData = await Doctor.findByPk(id, {
      include: [
        { model: Specialization, attributes: ['name', 'icon_url'] },
        { model: Schedule, attributes: ['hari', 'jam_mulai', 'jam_selesai', 'status'] },
        { model: Hospital, through: { attributes: [] }, attributes: ['name', 'city'] },
        { model: DoctorEducation, attributes: ['degree', 'university', 'graduation_year'] },
        {
          model: Consultation,
          where: { status: 'completed', rating: { [Op.ne]: null } },
          required: false,
          attributes: ['id', 'rating', 'review', 'created_at'],
          include: [{ model: Patient, attributes: ['full_name', 'profile_picture'] }]
        }
      ]
    });

    if (!doctorData) {
      return res.status(404).json({ message: "Dokter tidak ditemukan" });
    }

    const docJson = doctorData.toJSON();
    const statusObj = checkOnlineStatus(docJson.Schedules);
    res.json({ ...docJson, ...statusObj });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDoctorByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const doctorData = await Doctor.findOne({
      where: { user_id: userId },
      include: [
        { model: Specialization, attributes: ['name'] },
        { model: DoctorEducation, attributes: ['degree', 'university', 'graduation_year'] }
      ]
    });

    if (!doctorData) return res.status(404).json({ message: "Dokter tidak ditemukan" });

    res.json(doctorData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDoctorFinance = async (req, res) => {
  try {
    const { id } = req.params; 
    
    const doctor = await Doctor.findOne({ where: { user_id: id } });
    if (!doctor) return res.status(404).json({ message: "Dokter tidak ditemukan" });

    const consultations = await Consultation.findAll({
      where: { doctor_id: doctor.id, status: 'completed' },
      include: [{ model: Patient, attributes: ['full_name'] }],
      order: [['created_at', 'DESC']]
    });

    let totalIncomeGross = 0;
    const history = consultations.map(c => {
      const fee = Number(c.consultation_fee);
      totalIncomeGross += fee;
      const netIncome = fee * 0.8; 
      return {
        ...c.toJSON(),
        net_income: netIncome
      };
    });

    const totalIncomeNet = totalIncomeGross * 0.8;

    const withdrawals = await DoctorWithdrawal.findAll({
      where: { 
        doctor_id: doctor.id,
        status: { [Op.in]: ['pending', 'approved'] }
      }
    });

    const totalWithdrawn = withdrawals.reduce((sum, w) => sum + Number(w.amount), 0);
    const availableBalance = totalIncomeNet - totalWithdrawn;

    const withdrawalHistory = await DoctorWithdrawal.findAll({
      where: { doctor_id: doctor.id },
      order: [['requested_at', 'DESC']]
    });

    res.json({
      totalIncome: totalIncomeNet,
      totalSessions: consultations.length,
      availableBalance: availableBalance > 0 ? availableBalance : 0, 
      history: history,
      withdrawals: withdrawalHistory
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const requestWithdrawal = async (req, res) => {
  try {
    const { id } = req.params; 
    const { amount, bank_name, account_number } = req.body;

    const doctor = await Doctor.findOne({ where: { user_id: id } });
    if (!doctor) return res.status(404).json({ message: "Dokter tidak ditemukan" });

    const consultations = await Consultation.findAll({ where: { doctor_id: doctor.id, status: 'completed' } });
    const totalIncomeNet = consultations.reduce((sum, c) => sum + Number(c.consultation_fee), 0) * 0.8;
    
    const withdrawals = await DoctorWithdrawal.findAll({
      where: { doctor_id: doctor.id, status: { [Op.in]: ['pending', 'approved'] } }
    });
    const totalWithdrawn = withdrawals.reduce((sum, w) => sum + Number(w.amount), 0);
    const availableBalance = totalIncomeNet - totalWithdrawn;

    if (amount > availableBalance) {
      return res.status(400).json({ message: "Saldo tidak mencukupi" });
    }

    const newWithdrawal = await DoctorWithdrawal.create({
      doctor_id: doctor.id,
      amount,
      bank_name,
      account_number,
      status: 'pending'
    });

    res.status(201).json({ message: "Permintaan penarikan dana berhasil dikirim.", data: newWithdrawal });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateDoctorProfile = async (req, res) => {
  try {
      const { id } = req.params;
      const { full_name, experience_years, bio, educations } = req.body;

      const doctor = await Doctor.findOne({ where: { user_id: id } });
      if (!doctor) return res.status(404).json({ message: "Data dokter tidak ditemukan" });

      let updateData = { full_name, experience_years, bio };
      let profile_picture = doctor.profile_picture;

      if (req.file) {
          profile_picture = `/uploads/${req.file.filename}`;
          updateData.profile_picture = profile_picture;
      }

      await Doctor.update(updateData, { where: { user_id: id } });

      if (educations) {
          const parsedEducations = JSON.parse(educations);
          await DoctorEducation.destroy({ where: { doctor_id: doctor.id } });
          if (parsedEducations.length > 0) {
              const eduRecords = parsedEducations.map(edu => ({
                  doctor_id: doctor.id,
                  degree: edu.degree,
                  university: edu.university,
                  graduation_year: edu.graduation_year || null
              }));
              await DoctorEducation.bulkCreate(eduRecords);
          }
      }

      res.json({ message: "Profil berhasil diperbarui!", profile_picture });
  } catch (error) {
      res.status(500).json({ message: error.message });
  }
};