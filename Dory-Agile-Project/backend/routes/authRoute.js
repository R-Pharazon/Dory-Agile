import express from 'express';
import multer from 'multer';
import path from 'path';
import { register, loginSimple } from '../controllers/authController.js';

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/source/image');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

router.post('/register', upload.single('str_file'), register);
router.post('/login', loginSimple);

export default router;