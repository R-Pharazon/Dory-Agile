// import { verify } from 'jsonwebtoken';

// const verifyToken = (req, res, next) => {
//     const token = req.header('Authorization');
//     if (!token) {
//         return res.status(401).json({ message: "Akses Ditolak! Anda belum login." });
//     }
//     try {
//         const decoded = verify(token, 'SECRET_KEY_KITA'); 
//         req.user = decoded;
//         next();
//     } catch (err) {
//         res.status(400).json({ message: "Token tidak valid atau sudah expired!" });
//     }
// };

// export default verifyToken;
// contoh saja