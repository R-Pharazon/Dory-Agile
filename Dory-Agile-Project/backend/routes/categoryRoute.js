import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getCategories, getFlatCategories, createCategory, updateCategory, deleteCategory } from '../controllers/categoryController.js';

const uploadDir = 'uploads/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, 'cat-' + Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });
const router = express.Router();

router.get('/', getCategories);
router.get('/flat', getFlatCategories);
router.post('/', upload.single('image'), createCategory);
router.put('/:id', upload.single('image'), updateCategory);
router.delete('/:id', deleteCategory);

export default router;