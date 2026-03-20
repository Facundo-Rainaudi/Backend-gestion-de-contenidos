//Importamos dependencias
const express = require("express");
const cors = require("cors");

//Conectamos a la base de datos
const connection = require("./database/connection");

connection();

//Creamos el servidor de node
const app = express(); //Creamos una instancia de express para configurar el servidor
const port = 3907; //Definimos el puerto en el que se ejecutará el servidor

//Configuramos el cors
app.use(cors()); //Permite que el servidor acepte peticiones de otros dominios y haya menos errores

//Convertimos los datos del body a objetos de js
app.use(express.json()); //Permite que el servidor entienda los datos que vienen en formato json y los convierta a objetos de js
app.use(express.urlencoded({extended: true})); //Permite que el servidor entienda los datos que vienen en formato urlencoded y los convierta a objetos de js

//Cargamos las rutas
const userRoutes = require("./routes/userRoutes");
const articleRoutes = require("./routes/articleRoutes");

app.use("/api/user", userRoutes); //Cargamos las rutas de usuario, todas las rutas que empiecen por /api/user/ van a ser manejadas por el router de userRoutes
app.use("/api/article", articleRoutes); //Cargamos las rutas de articulo, todas las rutas que empiecen por /api/article/ van a ser manejadas por el router de articleRoutes

//Iniciamos el servidor
app.listen(port, () => {
    console.log(`Servidor de node corriendo en el puerto ${port}`);
});