import express from 'express';
import { 
  getDoctorSchedules, 
  addSchedule, 
  updateSchedule, 
  deleteSchedule, 
  toggleScheduleStatus 
} from '../controllers/scheduleController.js';

const router = express.Router();

router.get('/user/:userId', getDoctorSchedules);
router.post('/', addSchedule);
router.put('/:id', updateSchedule);
router.delete('/:id', deleteSchedule);
router.put('/:id/toggle', toggleScheduleStatus);

export default router;