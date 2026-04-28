import { Medicine, Category, Branch, BranchStock, sequelize } from '../models/index.js';

export const getProducts = async (req, res) => {
    try {
        const { category } = req.query;
        const includeCategory = { model: Category, attributes: [] };
        if (category && category !== 'Semua') {
            includeCategory.where = { name: category };
        }
        const products = await Medicine.findAll({
            attributes: [
                ['id', '_id'], 'name', 'description', 'price', 'discount', ['image_url', 'image'], 'category_id', 'medical_class',
                [ sequelize.literal(`COALESCE((SELECT SUM(stock) FROM branch_stock WHERE branch_stock.medicine_id = Medicine.id), 0)`), 'stock' ],
                [sequelize.col('Category.name'), 'category']
            ],
            include: [includeCategory],
            raw: true
        });

        const formattedProducts = products.map(p => ({
            ...p,
            price: Number(p.price),
            discount: Number(p.discount || 0),
            stock: Number(p.stock || 0)
        }));

        res.json(formattedProducts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getProductById = async (req, res) => {
    try {
        const product = await Medicine.findOne({
            where: { id: req.params.id },
            attributes: [
                ['id', '_id'], 'name', 'description', 'price', 'discount', ['image_url', 'image'], 'category_id', 'medical_class',
                [ sequelize.literal(`COALESCE((SELECT SUM(stock) FROM branch_stock WHERE branch_stock.medicine_id = Medicine.id), 0)`), 'stock' ],
                [sequelize.col('Category.name'), 'category']
            ],
            include: [{ model: Category, attributes: [] }],
            raw: true
        });
        
        if (!product) return res.status(404).json({ message: "Product not found" });

        product.price = Number(product.price);
        product.discount = Number(product.discount || 0);
        product.stock = Number(product.stock || 0);

        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getAdminProducts = async (req, res) => {
    try {
        const products = await Medicine.findAll({
            include: [{ model: Category, attributes: ['name'] }],
            order: [['id', 'ASC']]
        });

        const formattedAdminProducts = products.map(p => {
            const data = p.toJSON();
            data.price = Number(data.price);
            data.discount = Number(data.discount || 0);
            return data;
        });

        res.json(formattedAdminProducts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createProduct = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const productData = { ...req.body };
        if (req.file) {
            productData.image_url = `/uploads/${req.file.filename}`;
        }

        const newMedicine = await Medicine.create(productData, { transaction: t });
        const branches = await Branch.findAll();
        if (branches.length > 0) {
            const initialStocks = branches.map(b => ({
                branch_id: b.id,
                medicine_id: newMedicine.id,
                stock: 0
            }));
            await BranchStock.bulkCreate(initialStocks, { transaction: t });
        }
        await t.commit();
        res.status(201).json(newMedicine);
    } catch (error) {
        await t.rollback();
        res.status(500).json({ message: error.message });
    }
};

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = { ...req.body };
        if (req.file) {
            updateData.image_url = `/uploads/${req.file.filename}`;
        }
        await Medicine.update(updateData, { where: { id } });
        res.json({ message: "Produk berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await Medicine.destroy({ where: { id } });
        res.json({ message: "Produk berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};