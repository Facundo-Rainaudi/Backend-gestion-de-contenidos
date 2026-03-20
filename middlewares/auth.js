//Importamos los modulos
const jwt = require("jwt-simple");

//Importamos la clave secreta de jwt
const { secret } = require("../helpers/jwt");

//Middleware de autenticacion
exports.auth = (req, res, next) => {

    //Comprobamos si llega la cabecera de autenticacion
    if(!req.headers.authorization){

        res.status(404).json({
            status: "error",
            message: "La peticion no tiene la autenticacion"
        });
    }

    //Limpiamos el token de comillas
    let token = req.headers.authorization.replace(/['"'] + /g, ""); //Eliminamos las comillas simples y dobles del token

    //Decodificamos el token
    try{

        let payload = jwt.decode(token, secret); //Decodificamos el token con la clave secreta
        console.log(payload); //Mostramos el payload del token por consola para comprobar que se ha decodificado correctamente

        
        //Obtenemos la fecha actual y la fecha de expiracion del token, que en este caso es de 30 dias
        let fecha = Math.floor(Date.now() / 1000);

        //Comprobamos la expiracion del token
        if(payload.exp <= fecha){

            return res.status(401).json({
                status: "error",
                message: "El token ha expirado"
            });
        }

        //Agregamos el payload del token a la request para tener los datos del usuario en las rutas privadas
        req.user = payload; 

    }catch(error){

        res.status(404).json({
            status: "error",
            message: "Autenticacion invalida"
        });
    }

    next(); //Pasamos al siguiente middleware o a la accion del controlador
}