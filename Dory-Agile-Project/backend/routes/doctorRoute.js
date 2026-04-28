import express from 'express';
import multer from 'multer';
import path from 'path';
import { 
    getAllDoctors, 
    getDoctorById, 
    getDoctorFinance, 
    requestWithdrawal, 
    getDoctorByUserId, 
    updateDoctorProfile 
} from '../controllers/doctorController.js';

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/');
    },
    filename: function (req, file, cb) {
        cb(null, 'doctor-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

const router = express.Router();

router.get('/', getAllDoctors);
router.get('/user/:userId', getDoctorByUserId); 
router.get('/:id', getDoctorById);
router.get('/:id/finance', getDoctorFinance); 
router.post('/:id/withdraw', requestWithdrawal); 
router.put('/:id/profile', upload.single('profile_picture'), updateDoctorProfile);

export default router;