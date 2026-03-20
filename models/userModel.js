//Importaciones de moongose
const {Schema, model} = require("mongoose");
const { default: isEmail } = require("validator/lib/isEmail");
const { avatar } = require("../controllers/userController");

//Definicion del schema
const userSchema = new Schema({
    name: {type: String, required: true},
    surname: {type: String, required: true},
    nick: {type: String, required: true},
    email: {type: String, required: true},
    avatar: {type: String, default: "default.png"},
    bio: {type: String},
    password: {type: String, required: true},
    created_at: {type: Date, default: Date.now}
});

//Exportamos
//exportamos el modelo de usuario, el tercer parametro es el nombre de la coleccion en la base de datos, si no se pone se pone el nombre del modelo en minuscula y pluralizado (users)
module.exports = model("User", userSchema, "users"); 