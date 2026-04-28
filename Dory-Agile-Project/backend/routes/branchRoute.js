import express from 'express';
import { getAllBranches, createBranch, updateBranch, deleteBranch } from '../controllers/branchController.js';

const router = express.Router();

router.get('/', getAllBranches);
router.post('/', createBranch);
router.put('/:id', updateBranch);
router.delete('/:id', deleteBranch);

export default router;