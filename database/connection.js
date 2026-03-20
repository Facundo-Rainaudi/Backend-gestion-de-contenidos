//Importamos la dependencia de mongoose
const mongoose = require("mongoose");

//Conectamos a la base de datos
const connection = async () => {
    try{

        await mongoose.connect("mongodb://127.0.0.1:27017/bd-blog");

        console.log("Conexion exitosa a la bd-blog");

    }catch(error){
        console.log(error);

        throw new Error("No se pudo conectar a la base de datos");
    }
}

//Exportamos la conexión para usarla en otros archivos
module.exports = connection;