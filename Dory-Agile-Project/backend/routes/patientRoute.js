import express from 'express';
import multer from 'multer';
import path from 'path';
import { getPatientById, updatePatientProfile } from '../controllers/patientController.js';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });
const router = express.Router();

router.get('/:id', getPatientById);
router.put('/:id', upload.single('profile_picture'), updatePatientProfile);

export default router;