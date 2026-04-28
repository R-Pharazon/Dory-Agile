import express from 'express';
import multer from 'multer';
import path from 'path';
import { getDigitalPrescriptions, uploadPhysicalPrescription } from '../controllers/prescriptionController.js';

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, 'resep-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });
const router = express.Router();

router.get('/digital/:userId', getDigitalPrescriptions);
router.post('/upload', upload.single('image'), uploadPhysicalPrescription);

export default router;