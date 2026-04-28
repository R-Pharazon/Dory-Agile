import { CartItem, Medicine, Patient, Category } from '../models/index.js';

export const getCart = async (req, res) => {
    try {
        const { userId } = req.params;
        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (!patient) return res.json([]);

        const cartItems = await CartItem.findAll({
            where: { patient_id: patient.id },
            include: [{ 
                model: Medicine,
                include: [{ model: Category, attributes: ['name'] }]
            }]
        });
        
        const formattedCart = cartItems.map(item => ({
            cart_item_id: item.id,
            _id: item.Medicine.id,
            name: item.Medicine.name,
            price: item.Medicine.price,
            discount: item.Medicine.discount,
            image: item.Medicine.image_url,
            category: item.Medicine.Category ? item.Medicine.Category.name : '',
            qty: item.quantity,
            from_prescription_id: item.from_prescription_id
        }));

        res.json(formattedCart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const addToCart = async (req, res) => {
    try {
        const { userId } = req.params;
        const { medicine_id, quantity, from_prescription_id } = req.body;

        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (!patient) return res.status(404).json({ message: "Pasien tidak ditemukan" });

        let cartItem = await CartItem.findOne({
            where: { patient_id: patient.id, medicine_id }
        });

        if (cartItem && !cartItem.from_prescription_id && !from_prescription_id) {
            cartItem.quantity += quantity;
            await cartItem.save();
        } else {
            cartItem = await CartItem.create({
                patient_id: patient.id,
                medicine_id,
                quantity,
                from_prescription_id: from_prescription_id || null
            });
        }
        res.status(201).json({ message: "Berhasil ditambahkan ke keranjang" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCartItemQty = async (req, res) => {
    try {
        const { cartItemId } = req.params;
        const { quantity } = req.body;
        await CartItem.update({ quantity }, { where: { id: cartItemId } });
        res.json({ message: "Kuantitas diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const { cartItemId } = req.params;
        await CartItem.destroy({ where: { id: cartItemId } });
        res.json({ message: "Item dihapus dari keranjang" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const clearCart = async (req, res) => {
    try {
        const { userId } = req.params;
        const patient = await Patient.findOne({ where: { user_id: userId } });
        if (patient) {
            await CartItem.destroy({ where: { patient_id: patient.id } });
        }
        res.json({ message: "Keranjang dikosongkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};