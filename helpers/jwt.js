//Importar dependencias
const jwt = require("jwt-simple");

//Creamos clave sercreta para el token jwt
const secret = "clave-de-mi-backend-DE-NODE-puntoJS";

//Creamo una funcion para generar token
const createToken = (user) => {

    //Obtenemos la fecha actual y la fecha de expiracion del token, que en este caso es de 30 dias
    let fecha = Math.floor(Date.now() / 1000);
    let fechaExpiracion = fecha + 30 * 24 * 60 * 60; //30 dias en segundos

    //Creamos el payload del token, que es la informacion que queremos guardar en el token
    let payload = { 
        id: user._id,
        name: user.name,
        surname: user.surname,
        nick: user.nick,
        email: user.email,
        bio: user.bio,
        avatar: user.avatar,
        fechaActual: fecha,
        fechaExp: fechaExpiracion
    };

    //Codificamos el payload con la clave secreta y devolvemos el token
    return jwt.encode(payload, secret);
}

//Exportamos la funcion de generar token
module.exports = {
    createToken,
    secret
}