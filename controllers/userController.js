//Importaciones
const path = require("path");
const fs = require("fs");
const bcrypt = require("bcryptjs");
const validate = require("../helpers/validate-user");
const jwt = require("../helpers/jwt");
const userModel = require("../models/userModel"); //Importamos el modelo de usuario para poder interactuar con la base de datos

//Acciones
const register = (req, res) => {

    //Recogemos los datos de la peticion
    let body = req.body; //Recogemos los datos q vienen en el body de la peticion.

    //Validamos los datos
    try {

        validate(body); //Si la validacion no se supera, se lanza un error y se va al catch, si se supera, se continua con el codigo.

    } catch (error) {
        return res.status(400).json({
            status: "error",
            message: "Validacion de usuario no superada"
        });
    }

    //Control de usuarios duplicados
    userModel.find({
        /*
            $or: operador logico de mongo, busca en la base de datos si hay algun usuario con el mismo email o el mismo nick, 
            si encuentra alguno, devuelve un array con los usuarios encontrados, si no encuentra ninguno, devuelve un array vacio.
        */
        $or: [
            { email: body.email.toLowerCase() },
            { nick: body.nick.toLowerCase() }
        ]
    }).then(async (users) => {

        if (users && users.length >= 1) {

            return res.status(400).json({
                status: "error",
                message: "El usuario ya existe"
            })
        }

        //Ciframos la contraseña
        let password = await bcrypt.hash(body.password, 10); //Ciframos la contraseña con bcrypt, el segundo parametro es el numero de rondas de cifrado, cuanto mas alto, mas seguro pero mas lento.
        body.password = password; //Reemplazamos la contraseña sin cifrar por la contraseña cifrada.

        //Creamos el objeto usuario
        body.email = body.email.toLowerCase(); //Convertimos el email a minusculas para evitar problemas de mayusculas y minusculas.
        body.nick = body.nick.toLowerCase(); //Convertimos el nick a minusculas para evitar problemas de mayusculas y minusculas.

        let userToSave = new userModel(body); //Creamos un nuevo objeto de tipo userModel con los datos del body, este objeto tiene los metodos para interactuar con la base de datos.

        //Guardamos el usuario en la base de datos
        userToSave.save().then((userSaved) => {

            if (!userSaved) {

                return res.status(500).json({
                    status: "error",
                    message: "El usuario no se ha guardado correctamente"
                });
            }

            //Ocultar contrasenia
            const userCleaned = userSaved.toObject(); //Convertimos el objeto de mongoose a un objeto de javascript para poder manipularlo, ya que el objeto de mongoose tiene metodos y propiedades que no necesitamos en la respuesta.
            delete userCleaned.password; //Eliminamos la propiedad password del objeto userCleaned para no devolverla en la respuesta.

            return res.status(200).json({
                status: "succes",
                user: userCleaned
            });

        }).catch((error) => {
            return res.status(500).json({
                status: "error",
                message: "Error al guardar usuario"
            });
        })

        //Devolvemos una respuesta
        return res.status(200).json({
            status: 200,
            message: "Accion para registrar un usuario",
            data: body
        });

    }).catch((error) => {
        console.log(error);

        return res.status(500).json({
            status: "error",
            message: "Error en la consulta del usuario duplicado"
        });
    });
} //este seria una accion por post, ya q guardamos los datos de un usuario en la bd.

const login = (req, res) => {

    //Guardamos los datos del body
    let body = req.body;

    //Comprobamos q lleguen bien
    if (!body.email || !body.password) {

        return res.status(400).json({
            status: "error",
            message: "Faltan datos para enviar"
        });
    }

    //Comprobamos q el usuario exista
    userModel.findOne({

        email: body.email.toLowerCase() //Buscamos todos los usuarios q tengan el mismo email de la consulta

    }).then(user => {

        //Comparamos la contraseña
        let pwd = bcrypt.compareSync(body.password, user.password); //Comparamos la contraseña sin cifrar con la contraseña cifrada

        if (!pwd) {

            return res.status(400).json({
                status: "error",
                message: "La contraseña no es correcta"
            });
        }

        //Creamos el token jwt con la informacion del usuario, este token se va a usar para autenticar al usuario en las rutas privadas del backend
        let token = jwt.createToken(user);

        //Devuelvo el resultado
        return res.status(200).json({
            status: "success",
            user: {
                _id: user._id,
                name: user.name,
                nick: user.nick
            },
            token
        });
    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al identificar al usuario"
        });
    })


} //accion por post, ya q identificamos al usuario y le damos un token de acceso para q pueda acceder a las rutas privadas del backend.

const profile = (req, res) => {

    let id = req.params.id;

    user.findById(id)
        .select({ //Con el select, podemos elegir que campos queremos devolver en la respuesta
            "password": 0,
            "email": 0,
            "created_at": 0
        })
        .then(myUser => { //Si el usuario existe, se devuelve la informacion del usuario, si no existe, se devuelve un error

            if (!myUser) {
                return res.status(404).json({
                    status: "error",
                    message: "El usuario no existe"
                });
            }

            return res.status(200).json({
                status: "success",
                user: myUser
            });
        })
        .catch(error => {
            return res.status(404).json({
                status: "error",
                message: "Error al buscar usuario"
            });
        })

} //accion por get, ya q vamos a sacar informacion del servidor.

const update = async (req, res) => {

    try {

        //Conseguimos la identidad del usuario
        const userIdentity = req.user;

        //Creamos objetos con los datos nuevos
        let userToUpdate = {
            name: req.body.name ?? userIdentity.name, //Si el campo "name" viene en el body, se usa ese valor, si no viene, se usa el valor del usuario identificado
            surname: req.body.surname ?? userIdentity.surname,
            nick: req.body.nick.toLowerCase() ?? userIdentity.nick,
            email: req.body.email.toLowerCase() ?? userIdentity.email,
            bio: req.body.bio ?? userIdentity.bio
        }

        //Validamos los datos
        validate(userToUpdate, false);

        //Buscamos si el usuario ya existe en la bd
        const users = await userModel.find({
            $or: [
                { email: userToUpdate.email.toLowerCase() },
                { nick: userToUpdate.nick.toLowerCase() }
            ]
        });

        //Recorremos y comprobamos los usuarios
        //comprobamos si el usuario encontrado es diferente al usuario identificado, si es diferente, significa que el email o el nick ya esta en uso por otro usuario, si es el mismo, significa que el email o el nick no ha cambiado y no hay problema
        const userExist = users.some(user => user._id.toString() !== userIdentity.id.toString());

        //Si el usuario existe, devolvemos un error
        if (userExist) {
            return res.status(400).json({
                status: "error",
                message: "El email o el nick ya esta en uso"
            });
        }

        //Actualizamos el usuario en bd
        /*  Con el metodo findByIdAndUpdate, buscamos el usuario por su id y lo actualizamos con los datos del objeto userToUpdate, 
            el tercer parametro {new: true} es para que nos devuelva el usuario actualizado en la respuesta, si no se pone, devuelve el usuario antes de actualizarlo.
        */
        const userUpdated = await userModel.findByIdAndUpdate(userIdentity.id, userToUpdate, { new: true, select: "-password" });

        //Si no se ha podido actualizar el usuario, devolvemos un error
        if (!userUpdated) {
            return res.status(404).json({
                status: "error",
                message: "No se puede actualizar el usuario"
            });
        }

        //Si todo funciona correctamente, devolvemos el usuario actualizado
        return res.status(200).json({
            status: 200,
            user: userUpdated
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: "Error al actualizar usuario"
        });
    }

} //accion por put, porque vamos a actualizar los datos de un usuario.

const upload = async (req, res) => {

    //Recogemos el id del usuario
    const userId = req.params.id;

    //Recogemos el fichero del usuario y comprobar q exista
    if (!req.file) {

        return res.status(400).json({
            status: "error",
            message: "La peticion no incluye una imagen"
        });
    }

    try {

        //Nombre del archivo
        /*
            Con el destructuring, sacamos el originalname, filename y path del archivo subido, 
            estos datos los proporciona multer en la propiedad "file" de la request, 
            el originalname es el nombre original del archivo, el filename es el nombre del archivo generado por multer, 
            y el path es la ruta donde se ha guardado el archivo en el servidor.
        */
        const { originalname, filename, path: filePath } = req.file;

        //Sacamos la extension del archivo
        /*
            Con el metodo extname de path, sacamos la extension del archivo, y con el metodo toLowerCase, 
            convertimos la extension a minusculas para evitar problemas con las mayusculas y minusculas en las extensiones
        */
        const extImage = path.extname(originalname).toLowerCase();
        const validExtensions = [".png", ".jpg", ".jpeg", ".gif"]; //Array con las extensiones validas para las imagenes de los usuarios

        //Sino es correcta la extension, eliminamos el archivo
        if (!validExtensions.includes(extImage)) {

            fs.unlinkSync(filePath);

            return res.status(400).json({
                status: "error",
                message: "La extension del archivo no es valida"
            });
        }

        //Si fuera valida la extension buscamos y actualizamos el usuario en bd
        const userUpdated = await userModel.findByIdAndUpdate(userId, { avatar: filename }, { new: true, select: "-password" });

        //Si no se ha podido actualizar el usuario, devolvemos un error
        if (!userUpdated) {

            return res.status(400).json({
                status: "error",
                message: "El usuario no existe"
            });
        }

        //Si todo funciona correctamente, devolvemos el usuario actualizado
        return res.status(200).json({
            status: "success",
            message: "Avatar actualizado correctamente",
            user: userUpdated
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: "Error al actualizar el avatar del usuario",
            error: error.message
        });
    }

} //accion por put o por post, depende la situacion, en este caso usamos put.

const avatar = (req, res) => {

    //Recibimos un fichero
    let file = req.params.file;
    let filePath = "./uploads/avatars/" + file;

    console.log("Archivo pedido:", file);
    console.log("Ruta construida:", filePath);

    //Comprobamos q el fichero exista, si existe, lo devolvemos, si no existe, devolvemos un error
    fs.stat(filePath, (error, exist) => {

        if(!error && exist){

            /*
                Con el metodo resolve de path, resolvemos la ruta del archivo para poder enviarlo en la respuesta, 
                ya que el metodo sendFile necesita la ruta absoluta del archivo para poder enviarlo, y con el metodo resolve, 
                convertimos la ruta relativa en una ruta absoluta
            */
            return res.sendFile(path.resolve(filePath)); 

        }else{

            return res.status(404).json({
                status: "error",
                message: "La imagen no existe",
            })
        }   
    });
} //accion por get, ya q vamos a sacar la imagen del usuario del servidor.

// const soloParaUsuariosIdentificados = (req, res) => {

//     return res.status(200).json({
//         status: "success",
//         message: "Accion solo para usuarios identificados",
//         datosUsuario: req.user //En esta accion vamos a devolver los datos del usuario q se han agregado a la request en el middleware de autenticacion, si el token es valido, se agregan los datos del usuario a la request, si el token no es valido, no se agrega nada a la request.
//     });
// }

//Exportaciones
module.exports = {
    register,
    login,
    profile,
    update,
    upload,
    avatar
    //soloParaUsuariosIdentificados
} 