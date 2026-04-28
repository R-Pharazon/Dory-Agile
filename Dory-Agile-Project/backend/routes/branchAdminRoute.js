import express from 'express';
import { 
    getBranchAdmins, 
    getBranchesList, 
    createBranchAdmin, 
    updateBranchAdmin, 
    deleteBranchAdmin 
} from '../controllers/branchAdminController.js';

const router = express.Router();

router.get('/', getBranchAdmins);
router.get('/branches', getBranchesList);
router.post('/', createBranchAdmin);
router.put('/:id', updateBranchAdmin);
router.delete('/:id', deleteBranchAdmin);

export default router;