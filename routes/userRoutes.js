//Importaciones
const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { auth } = require("../middlewares/auth");

//Subida de archivos
const multer = require("multer");

/*  
    Configuracion de multer para la subida de archivos, en este caso, para subir las imagenes de los usuarios, 
    se guardan en la carpeta uploads/avatars, el nombre del archivo se genera con el prefijo "avatar-", 
    seguido de la fecha actual en milisegundos y el nombre original del archivo
*/
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "./uploads/avatars");
    },
    filename: (req, file, cb) => {
        cb(null, "avatar-" + Date.now() + "-" + file.originalname);
    }
});

//Creamos el middleware de multer para la subida de archivos, en este caso, para subir las imagenes de los usuarios
const uploadsAvatars = multer({ storage: storage });

//Definimos las rutas
router.post("/register", userController.register); //Ruta para registrar un usuario
router.post("/login", userController.login); //Ruta para identificar a un usuario y generar un token de acceso para las rutas privadas del backend
router.get("/profile/:id", userController.profile); //Ruta para ver el perfil de un usuario, esta ruta es privada, solo pueden acceder los usuarios identificados con un token de acceso valido.
router.put("/update", auth, userController.update); //Ruta para actualizar los datos de un usuario, esta ruta es privada, solo pueden acceder los usuarios identificados con un token de acceso valido.
router.put("/upload", [auth, uploadsAvatars.single("file0")], userController.upload); //Ruta para subir la imagen de un usuario, esta ruta es privada, solo pueden acceder los usuarios identificados con un token de acceso valido.
router.get("/avatar/:file", userController.avatar); //Ruta para sacar la imagen de un usuario, esta ruta es publica, cualquier usuario puede acceder a ella para ver la imagen de un usuario.
//Ruta para probar el middleware de autenticacion, esta ruta es privada, solo pueden acceder los usuarios identificados con un token de acceso valido.
//router.get("/solo-para-identificados", auth, userController.soloParaUsuariosIdentificados);

//Exportamos las rutas
module.exports = router;