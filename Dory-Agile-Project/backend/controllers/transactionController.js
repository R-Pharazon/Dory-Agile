import { sequelize, Order, OrderItem, Patient, Medicine, BranchStock, Branch, UploadedPrescription, Prescription, StockMutation } from '../models/index.js';

export const createTransaction = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { userId, items, address, province, discount, prescription_id, paymentMethod } = req.body;

        const patient = await Patient.findOne({ where: { user_id: userId }, transaction: t });
        if (!patient) throw new Error("Data pasien tidak ditemukan");

        const discountAmountVal = discount ? parseInt(discount, 10) : 0;

        if (discountAmountVal > 0) {
            if (patient.hi_coins < discountAmountVal) {
                throw new Error("Saldo Hi-Coins tidak mencukupi");
            }
            patient.hi_coins -= discountAmountVal;
            await patient.save({ transaction: t });
        }

        const userProvince = province || "DKI Jakarta";
        const allBranches = await Branch.findAll({ raw: true, transaction: t });

        let primaryBranch = allBranches.find(b => b.province.toLowerCase() === userProvince.toLowerCase());
        let priorityList = [];

        if (primaryBranch) {
            priorityList.push(primaryBranch.id);
        }

        const hqBranch = allBranches.find(b => b.name.includes('HQ') || b.id === 3);
        
        const fallbackBranches = allBranches
            .filter(b => b.id !== primaryBranch?.id && b.id !== hqBranch?.id)
            .map(b => b.id);

        priorityList = [...priorityList, ...fallbackBranches];
        
        if (hqBranch && !priorityList.includes(hqBranch.id)) {
            priorityList.push(hqBranch.id);
        }

        let selectedBranchId = null;

        for (let bId of priorityList) {
            let isStockAvailable = true;
            for (let item of items) {
                const stockData = await BranchStock.findOne({
                    where: { branch_id: bId, medicine_id: item._id },
                    transaction: t
                });
                if (!stockData || stockData.stock < item.qty) {
                    isStockAvailable = false;
                    break;
                }
            }
            if (isStockAvailable) {
                selectedBranchId = bId;
                break;
            }
        }

        if (!selectedBranchId) {
            throw new Error("Maaf, stok obat tidak mencukupi di seluruh cabang kami.");
        }

        let calculatedItemTotal = 0;
        const verifiedItems = [];

        for (let item of items) {
            const medicine = await Medicine.findByPk(item._id, { transaction: t });
            if (!medicine) throw new Error(`Obat tidak ditemukan`);

            const discountAmountItem = (medicine.price * (medicine.discount || 0)) / 100;
            const finalPrice = medicine.price - discountAmountItem;
            calculatedItemTotal += finalPrice * item.qty;

            verifiedItems.push({
                medicine_id: medicine.id,
                quantity: item.qty,
                price_at_time: finalPrice
            });
        }

        const shippingFee = calculatedItemTotal > 0 ? 23000 : 0;
        const serviceFee = calculatedItemTotal > 0 ? 2000 : 0;
        const grandTotal = calculatedItemTotal + shippingFee + serviceFee - discountAmountVal;

        const order = await Order.create({
            patient_id: patient.id,
            branch_id: selectedBranchId,
            province: userProvince,
            shipping_fee: shippingFee,
            total_price: grandTotal,
            status: 'pending',
            payment_method: paymentMethod,
            address_delivery: address,
            prescription_id: prescription_id || null
        }, { transaction: t });

        for (let vItem of verifiedItems) {
            await OrderItem.create({
                order_id: order.id,
                medicine_id: vItem.medicine_id,
                quantity: vItem.quantity,
                price_at_time: vItem.price_at_time
            }, { transaction: t });

            await BranchStock.decrement('stock', {
                by: vItem.quantity,
                where: { branch_id: selectedBranchId, medicine_id: vItem.medicine_id },
                transaction: t
            });

            await StockMutation.create({
                branch_id: selectedBranchId,
                medicine_id: vItem.medicine_id,
                mutation_type: 'out',
                quantity: vItem.quantity,
                description: `Penjualan (Order #${order.id})`
            }, { transaction: t });
        }

        if (prescription_id) {
            const parts = prescription_id.split('-');
            if (parts.length === 2) {
                const prefix = parts[0];
                const rawId = parseInt(parts[1], 10);

                if (prefix === 'UPL') {
                    await UploadedPrescription.update(
                        { status: 'redeemed' }, 
                        { where: { id: rawId }, transaction: t }
                    );
                } else if (prefix === 'RSP') {
                    await Prescription.update(
                        { status: 'redeemed' }, 
                        { where: { id: rawId }, transaction: t }
                    );
                }
            }
        }

        await t.commit();
        res.status(201).json({ transactionId: order.id, ordered_at: order.ordered_at, message: "Order successful" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const cancelTransaction = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        
        const order = await Order.findByPk(id, { transaction: t });
        if (!order) throw new Error("Order not found");

        const items = await OrderItem.findAll({ where: { order_id: id }, transaction: t });

        let calculatedItemTotal = 0;
        for (let item of items) {
            calculatedItemTotal += (Number(item.price_at_time) * item.quantity);
            
            await BranchStock.increment('stock', {
                by: item.quantity,
                where: { branch_id: order.branch_id, medicine_id: item.medicine_id },
                transaction: t
            });

            await StockMutation.create({
                branch_id: order.branch_id,
                medicine_id: item.medicine_id,
                mutation_type: 'in',
                quantity: item.quantity,
                description: `Pembatalan Pesanan (Order #${order.id})`
            }, { transaction: t });
        }

        const serviceFee = calculatedItemTotal > 0 ? 2000 : 0;
        const expectedTotal = calculatedItemTotal + Number(order.shipping_fee) + serviceFee;
        const discountUsed = Math.round(expectedTotal - Number(order.total_price));

        const patient = await Patient.findByPk(order.patient_id, { transaction: t });
        if (patient) {
            let coinAdjustment = 0;
            if (discountUsed > 0) {
                coinAdjustment += discountUsed; 
            }
            if (['paid', 'processing', 'shipped', 'completed'].includes(order.status)) {
                const earnedCoins = Math.floor(Number(order.total_price) * 0.001);
                coinAdjustment -= earnedCoins;
            }
            
            patient.hi_coins += coinAdjustment;
            if (patient.hi_coins < 0) patient.hi_coins = 0;
            
            await patient.save({ transaction: t });
        }

        if (order.prescription_id) {
            const parts = order.prescription_id.split('-');
            if (parts.length === 2) {
                const prefix = parts[0];
                const rawId = parseInt(parts[1], 10);

                if (prefix === 'UPL') {
                    await UploadedPrescription.update(
                        { status: 'approved' }, 
                        { where: { id: rawId }, transaction: t }
                    );
                } else if (prefix === 'RSP') {
                    await Prescription.update(
                        { status: 'active' }, 
                        { where: { id: rawId }, transaction: t }
                    );
                }
            }
        }

        await Order.destroy({ where: { id }, transaction: t });
        await t.commit();
        res.json({ message: "Transaction canceled and stock, prescription, & coins restored" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const getUserOrders = async (req, res) => {
    try {
        const { userId } = req.params;
        const patient = await Patient.findOne({ where: { user_id: userId } });
        
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        const orders = await Order.findAll({
            where: { patient_id: patient.id },
            include: [
                {
                    model: OrderItem,
                    include: [{ model: Medicine, attributes: ['name', 'image_url'] }]
                },
                { model: Branch, attributes: ['name'] }
            ],
            order: [['ordered_at', 'DESC']]
        });

        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const simulatePayment = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        
        const order = await Order.findByPk(id, { transaction: t });
        if (!order) throw new Error("Pesanan tidak ditemukan");

        if (order.status === 'pending') {
            order.status = 'paid';
            await order.save({ transaction: t });

            const patient = await Patient.findByPk(order.patient_id, { transaction: t });
            if (patient) {
                const earnedCoins = Math.floor(Number(order.total_price) * 0.001);
                patient.hi_coins += earnedCoins;
                await patient.save({ transaction: t });
            }
        }

        await t.commit();
        res.json({ message: "Simulasi pembayaran berhasil, status diubah menjadi paid dan koin ditambahkan" });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};