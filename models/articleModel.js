//Importaciones de moongose
const {Schema, model} = require("mongoose");
const mongoosePaginate = require("mongoose-paginate-v2");

//Definimos el schema
const articleSchema = new Schema({
    title: {type: String, required: true},
    content: {type: String, required: true},
    user: {
        //El id del usuario que ha creado el articulo, es un objeto de tipo ObjectId porque es el id de un documento de la coleccion de usuarios 
        type: Schema.ObjectId, 
        /*
            Hace referencia al modelo de usuario, es decir, al documento de la coleccion de usuarios que tiene ese id, 
            esto es para poder hacer populate y traer los datos del usuario que ha creado el articulo
        */
        ref: "User" 
    },
    image: {type: String, default: "default.png"},
    created_at: {type: Date, default: Date.now}
});

//--Exportamos--
//le vinculamos nuestro "mongoosePaginate" y de esta manera cuando utilicemos el metodo del mongoosePaginate, nos tiene q paginar el listado
articleSchema.plugin(mongoosePaginate); 
module.exports = model("Article", articleSchema, "articles");