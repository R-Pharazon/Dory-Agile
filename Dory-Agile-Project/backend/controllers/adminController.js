import { BranchStock, Medicine, Category, Order, OrderItem, Patient, UploadedPrescription, Branch, sequelize, StockMutation } from '../models/index.js';

export const getBranchStock = async (req, res) => {
    try {
        const { branchId } = req.params;
        
        const medicines = await Medicine.findAll({
            include: [
                { model: Category, attributes: ['name'] },
                { 
                    model: BranchStock, 
                    where: { branch_id: branchId },
                    attributes: ['id', 'stock']
                }
            ]
        });

        const formattedStocks = medicines.map(med => ({
            id: med.BranchStocks[0].id,
            stock: med.BranchStocks[0].stock,
            Medicine: {
                id: med.id,
                name: med.name,
                medical_class: med.medical_class,
                price: med.price,
                image_url: med.image_url,
                Category: med.Category
            }
        }));

        res.json(formattedStocks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateBranchStock = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { branchId, medicineId } = req.params;
        const { stock, description } = req.body;

        const currentStockRecord = await BranchStock.findOne({ 
            where: { branch_id: branchId, medicine_id: medicineId },
            transaction: t
        });

        if (!currentStockRecord) {
            await t.rollback();
            return res.status(404).json({ message: "Stok tidak ditemukan" });
        }

        const delta = stock - currentStockRecord.stock;

        await BranchStock.update(
            { stock },
            { where: { branch_id: branchId, medicine_id: medicineId }, transaction: t }
        );

        if (delta !== 0) {
            await StockMutation.create({
                branch_id: branchId,
                medicine_id: medicineId,
                mutation_type: delta > 0 ? 'in' : 'out',
                quantity: Math.abs(delta),
                description: description || 'Penyesuaian Manual (Input Cepat Admin)'
            }, { transaction: t });
        }

        await t.commit();
        res.json({ message: "Stok berhasil diperbarui", stock });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const getStockHistory = async (req, res) => {
    try {
        const { branchId, medicineId } = req.params;
        const history = await StockMutation.findAll({
            where: { branch_id: branchId, medicine_id: medicineId },
            order: [['created_at', 'DESC']]
        });
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getBranchOrders = async (req, res) => {
    try {
        const { branchId } = req.params;
        const orders = await Order.findAll({
            where: { branch_id: branchId },
            include: [
                { model: Patient, attributes: ['full_name', 'phone'] },
                { model: OrderItem, include: [{ model: Medicine, attributes: ['name'] }] }
            ],
            order: [['ordered_at', 'DESC']]
        });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const order = await Order.findByPk(orderId);
        if (!order) return res.status(404).json({ message: "Pesanan tidak ditemukan" });

        order.status = status;
        await order.save();

        res.json({ message: "Status pesanan berhasil diperbarui", status: order.status });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getPendingPrescriptions = async (req, res) => {
    try {
        const { branchId } = req.params;
        const branch = await Branch.findByPk(branchId);
        
        if (!branch) return res.status(404).json({ message: "Cabang tidak ditemukan" });

        const prescriptions = await UploadedPrescription.findAll({
            where: { provinsi: branch.province, status: 'pending' },
            include: [{ model: Patient, attributes: ['full_name', 'phone'] }],
            order: [['created_at', 'ASC']]
        });
        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const verifyPrescription = async (req, res) => {
    try {
        const { id } = req.params;
        const { medicine_details } = req.body;

        const prescription = await UploadedPrescription.findByPk(id);
        if (!prescription) return res.status(404).json({ message: "Resep tidak ditemukan" });

        prescription.medicine_details = JSON.stringify(medicine_details);
        prescription.status = 'approved';
        await prescription.save();

        res.json({ message: "Resep berhasil diverifikasi" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const rejectPrescription = async (req, res) => {
    try {
        const { id } = req.params;
        
        const prescription = await UploadedPrescription.findByPk(id);
        if (!prescription) return res.status(404).json({ message: "Resep tidak ditemukan" });

        prescription.status = 'rejected';
        await prescription.save();

        res.json({ message: "Resep berhasil ditolak" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};