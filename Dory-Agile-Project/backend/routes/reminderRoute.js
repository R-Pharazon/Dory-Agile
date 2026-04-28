import express from 'express';
import {
    getRemindersByPatient,
    createReminder,
    updateReminder,
    toggleReminderStatus,
    deleteReminder
} from '../controllers/reminderController.js';

const router = express.Router();

router.get('/:patientId', getRemindersByPatient);
router.post('/', createReminder);
router.put('/:id', updateReminder);
router.patch('/:id/toggle', toggleReminderStatus);
router.delete('/:id', deleteReminder);

export default router;