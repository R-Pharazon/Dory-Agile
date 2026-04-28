import express from 'express';
import multer from 'multer';
import path from 'path';
import { 
    getAllSpecializations, 
    createSpecialization, 
    updateSpecialization, 
    deleteSpecialization 
} from '../controllers/specializationController.js';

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

router.get('/', getAllSpecializations);
router.post('/', upload.single('image'), createSpecialization);
router.put('/:id', upload.single('image'), updateSpecialization);
router.delete('/:id', deleteSpecialization);

export default router;