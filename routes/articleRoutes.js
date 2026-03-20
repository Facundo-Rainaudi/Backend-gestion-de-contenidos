//Importaciones
const express = require("express");
const router = express.Router();
const { auth } = require("../middlewares/auth");
const articleController = require("../controllers/articleController");

//Configuracion de subida de archivos
const multer = require("multer");

/*  
    Configuracion de multer para la subida de archivos, en este caso, para subir las imagenes de los posters, 
    se guardan en la carpeta uploads/posters, el nombre del archivo se genera con el prefijo "poster-", 
    seguido de la fecha actual en milisegundos y el nombre original del archivo
*/
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "./uploads/posters");
    },
    filename: (req, file, cb) => {
        cb(null, "poster-" + Date.now() + "-" + file.originalname);
    }
});

//Creamos el middleware de multer para la subida de archivos, en este caso, para subir las imagenes de los posters
const uploadsPosters = multer({ storage: storage });

//Defino las rutas
router.post("/save", auth, articleController.saveArticle);
router.get("/list/:page", articleController.listArticle);
router.get("/detail/:id", articleController.detailArticle);
router.put("/update", auth, articleController.updateArticle);
router.post("/generate-ia/:theme", auth, articleController.generateArticle);
router.delete("/delete/:id", auth, articleController.deleteArticle);
router.get("/by-user/:userId/:page", articleController.byUser);
router.get("/search/:search", articleController.searchArticle);
router.put("/upload/:id", [auth, uploadsPosters.single()], articleController.uploadImageArticle);
router.get("/poster/:file",articleController.posterArticle);

//Exportamos las rutas
module.exports = router;