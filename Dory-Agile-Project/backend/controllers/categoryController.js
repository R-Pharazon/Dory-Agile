import { Category } from '../models/index.js';

export const getCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({ raw: true });
        const level1 = categories.filter(c => c.parent_id === null);
        const result = level1.map(main => {
            const level2 = categories.filter(c => c.parent_id === main.id);
            const subCategories = level2.map(sub => {
                const level3 = categories.filter(c => c.parent_id === sub.id);
                return {
                    title: sub.name,
                    icon: sub.icon_class,
                    items: level3.map(item => item.name)
                };
            });
            return {
                name: main.name,
                icon: main.icon_class,
                subCategories: subCategories
            };
        });
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getFlatCategories = async (req, res) => {
    try {
        const categories = await Category.findAll({ order: [['id', 'ASC']] });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createCategory = async (req, res) => {
    try {
        const { name, icon_class, description, parent_id } = req.body;
        
        let finalIcon = icon_class || null;
        if (req.file) {
            finalIcon = `/uploads/${req.file.filename}`;
        }
        
        const newCat = await Category.create({ 
            name, 
            icon_class: finalIcon,
            description,
            parent_id: parent_id ? parseInt(parent_id) : null
        });
        res.status(201).json(newCat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, icon_class, description, parent_id, remove_image } = req.body;
        
        if (parseInt(id) === parseInt(parent_id)) {
            return res.status(400).json({ message: "Kategori tidak bisa menjadi induk untuk dirinya sendiri" });
        }

        let finalIcon = icon_class || null;
        if (req.file) {
            finalIcon = `/uploads/${req.file.filename}`;
        } else if (remove_image === 'true') {
            finalIcon = null;
        }

        let updateData = { 
            name, 
            icon_class: finalIcon, 
            description,
            parent_id: parent_id ? parseInt(parent_id) : null
        };

        await Category.update(updateData, { where: { id } });
        res.json({ message: "Kategori berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const hasChildren = await Category.findOne({ where: { parent_id: id } });
        if (hasChildren) {
            return res.status(400).json({ 
                message: "Kategori tidak bisa dihapus karena masih memiliki Sub-Kategori. Hapus sub-kategori di bawahnya terlebih dahulu." 
            });
        }
        await Category.destroy({ where: { id } });
        res.json({ message: "Kategori berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: "Gagal menghapus kategori." });
    }
};