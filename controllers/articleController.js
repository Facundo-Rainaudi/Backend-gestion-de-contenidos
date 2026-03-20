//Importaciones
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const OpenaAI = require("openai");
const validate = require("../helpers/validate-article");
const articleModel = require("../models/articleModel");
const { default: OpenAI } = require("openai");

//Acciones
const saveArticle = (req, res) => {

    //Recogemos los datos del articulo
    let body = req.body;

    //Validamos los datos
    try {

        validate(body); //Llamamos al metodo "validate" y le pasamos los datos del body 

    } catch (error) {

        return res.status(400).json({
            status: "error",
            message: "Validacion no superada"
        });
    }

    //Sacamos id del user logueado
    let IdUserLog = req.user.id;
    body.user = IdUserLog;

    //Creamos el objeto para el articulo
    let article = new articleModel(body);

    //Guardamos el objeto en la bd
    article.save().then(article => {

        if (!article) {

            return res.status(404).json({
                status: "error",
                message: "El articulo no se guardo bien",
            });
        }

        //Devolveros resultado
        return res.status(200).json({
            status: "success",
            message: "Articulo guardado correctamente",
            article,
        });

    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al guardar el articulo",
            error
        });
    });
};

const listArticle = (req, res) => {

    //Sacamos los parametros ":page"
    let params = req.params;

    //Controlamos la pagina en la q estamos
    let page = 1;

    if (params.page) {

        page = params.page;
    }

    //Configuramos moongose paginate
    let itemsPerPage = 10;

    //COMENTAR
    const options = {
        page,
        limit: itemsPerPage,
        sort: { created_at: -1 }, //Ordenamos de mas reciente al ultimo, por eso "-1"
        populate: { //Agregamos el metodo ".populate" para mostrar los datos del usuario
            path: "user", //Mostramos el objeto "user"
            select: "-password -__v -created_at" //Ocultamos los datos q no queremos mostrar, cuando hacemos la peticion
        }
    };

    //Consultamos y listamos los articulos (moongose paginate)
    articleModel.paginate({}, options).then(result => {

        //Verficamos q haya articulos para mostrar
        if (!result.docs) {

            return res.status(404).json({
                status: "error",
                message: "No hay articulos para mostrar"
            });
        }

        //Si todo funciona correctamente, mostramos el articulo, con la pagina, total de articulos y en q pagina nos encontramos
        return res.status(200).json({
            status: "success",
            page,
            itemsPerPage,
            total: result.totalDocs,
            articles: result.docs,
            pages: Math.ceil(result.totalDocs / itemsPerPage)
        });

        //En el caso de q haya algun problema, mostramos un error
    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al listar articulos",
            error,
        });
    });
}

const detailArticle = (req, res) => {

    //Tomamos el id
    const IdArticle = req.params.id;

    articleModel.findById(IdArticle)
        //COMENTAR
        .populate({
            path: "user", //Mostramos el objeto "user"
            select: "-password -__v -created_at" //Ocultamos los datos q no queremos mostrar, cuando hacemos la peticion
        })
        .then(article => {

            if (!article) {

                return res.status(404).json({
                    status: "error",
                    message: "Error al encontrar el articulo"
                });
            }

            return res.status(200).json({
                status: "success",
                article
            });

        }).catch(error => {

            return res.status(500).json({

                status: "error",
                message: "No existe el articulo"
            });
        });
}

const updateArticle = (req, res) => {

    //Recogemos los datos del body
    let body = req.body;

    //Validamos los datos del articulo
    try {

        validate(body); //Llamamos al metodo "validate" y le pasamos los datos del body 

    } catch (error) {

        return res.status(400).json({
            status: "error",
            message: "Validacion no superada"
        });
    }

    //Sacamos la identidad del usuario
    let userIdentity = req.user.id;

    articleModel.findById(body.id).then(article => {

        if (article.user.toString() == userIdentity.toString()) {

            //Hacemos una busqueda y actualizacion
            articleModel.findByIdAndUpdate(body.id, body, { new: true })
                .then(articleUpdated => {

                    if (!articleUpdated) {

                        return res.status(404).json({
                            status: "error",
                            message: "El articulo no existe"
                        });
                    }

                    //Si todo funciona correctamente, devolvemos el articulo actualizado
                    return res.status(200).json({
                        status: "success",
                        article: articleUpdated
                    });
                })
                .catch(error => {

                    return res.status(500).json({
                        status: "error",
                        message: "Error al actualizar articulo"
                    });
                });
        }
    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al buscar articulo"
        });
    });
}

const deleteArticle = (req, res) => {

    //Recogemos los datos del body
    let idArticle = req.params.id;

    //Sacamos la identidad del usuario
    let userIdentity = req.user.id;

    articleModel.findById(idArticle).then(article => {

        //Veridicamos
        if (article.user.toString() == userIdentity.toString()) {

            //Buscamos y elimininamos el articulo
            articleModel.findByIdAndDelete(idArticle)
                .then(articleDeleted => {

                    if (!articleDeleted) {

                        return res.status(404).json({
                            status: "error",
                            message: "El articulo no existe"
                        });
                    }

                    //Si todo funciona correctamente, devolvemos el articulo actualizado
                    return res.status(200).json({
                        status: "success",
                        article: articleDeleted
                    });
                })
                .catch(error => {

                    return res.status(500).json({
                        status: "error",
                        message: "Error al actualizar articulo"
                    });
                });
        }
    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al buscar articulo"
        });
    });
}

const byUser = (req, res) => {

    //Sacamos los parametros ":page"
    let params = req.params;

    //Controlamos la pagina en la q estamos
    let page = 1;

    if (params.page) {

        page = params.page;
    }

    //Configuramos moongose paginate
    let itemsPerPage = 5;

    //COMENTAR
    const options = {
        page,
        limit: itemsPerPage,
        sort: { created_at: -1 }, //Ordenamos de mas reciente al ultimo, por eso "-1"
        populate: { //Agregamos el metodo ".populate" para mostrar los datos del usuario
            path: "user", //Mostramos el objeto "user"
            select: "-password -__v -created_at" //Ocultamos los datos q no queremos mostrar, cuando hacemos la peticion
        }
    };

    //Consultamos y listamos los articulos (moongose paginate)
    articleModel.paginate({ user: req.params.userId }, options).then(result => {

        //Verficamos q haya articulos para mostrar
        if (!result.docs) {

            return res.status(404).json({
                status: "error",
                message: "No hay articulos para mostrar"
            });
        }

        //Si todo funciona correctamente, mostramos el articulo, con la pagina, total de articulos y en q pagina nos encontramos
        return res.status(200).json({
            status: "success",
            page,
            itemsPerPage,
            total: result.totalDocs,
            articles: result.docs,
            pages: Math.ceil(result.totalDocs / itemsPerPage)
        });

        //En el caso de q haya algun problema, mostramos un error
    }).catch(error => {

        return res.status(500).json({
            status: "error",
            message: "Error al listar articulos",
            error,
        });
    });
} //Nos permite sacar todos los articulos de un usuario

const searchArticle = (req, res) => {

    let searchString = req.params.search;

    articleModel.find({
        "$or": [
            { "title": { "$regex": searchString, "$options": "i" } },
            { "content": { "$regex": searchString, "$options": "i" } }
        ]
    })
        .sort({ created_at: -1 })
        .then(articles => {

            if (!articles) {
                return res.status(404).json({
                    status: "error",
                    message: "No hay articulos q coincidan con tu busqueda"
                });
            }

            return res.status(200).json({
                status: 200,
                articles
            });
        });

}

const uploadImageArticle = async (req, res) => {

    //Recogemos el id del usuario
    const userId = req.params.id;
    const articleId = req.params.id;

    //Recogemos el fichero del usuario y comprobar q exista
    if (!req.file) {

        return res.status(400).json({
            status: "error",
            message: "La peticion no incluye la imagen del articulo"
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

        //Comprobamos el dueño del articulo
        const article = await articleModel.findById(articleId);

        if (!article) {

            fs.unlinkSync(filePath);

            return res.status(400).json({
                status: "error",
                message: "El articulo no existe"
            });
        }

        if (article.user.toString() !== userId.toString()) {

            fs.unlinkSync(filePath);

            return res.status(400).json({
                status: "error",
                message: "No tienes permiso para subir imagenes a este articulo"
            });
        }

        //Si fuera valida la extension buscamos y actualizamos el usuario en bd
        const articleUpdated = await articleModel.findByIdAndUpdate(articleId, { image: filename }, { new: true });

        //Si no se ha podido actualizar el usuario, devolvemos un error
        if (!articleUpdated) {

            return res.status(400).json({
                status: "error",
                message: "El articulo no existe"
            });
        }

        //Si todo funciona correctamente, devolvemos el usuario actualizado
        return res.status(200).json({
            status: "success",
            message: "Avatar actualizado correctamente",
            article: articleUpdated
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: "Error al actualizar el articulo",
            error: error.message
        });
    }
}

const posterArticle = (req, res) => {

    //Recibimos un fichero
    let file = req.params.file;
    let filePath = "./uploads/posters/" + file;

    console.log("Archivo pedido:", file);
    console.log("Ruta construida:", filePath);

    //Comprobamos q el fichero exista, si existe, lo devolvemos, si no existe, devolvemos un error
    fs.stat(filePath, (error, exist) => {

        if (!error && exist) {

            /*
                Con el metodo resolve de path, resolvemos la ruta del archivo para poder enviarlo en la respuesta, 
                ya que el metodo sendFile necesita la ruta absoluta del archivo para poder enviarlo, y con el metodo resolve, 
                convertimos la ruta relativa en una ruta absoluta
            */
            return res.sendFile(path.resolve(filePath));

        } else {

            return res.status(404).json({
                status: "error",
                message: "La imagen no existe",
            })
        }
    });
}

dotenv.config();

const openai = new OpenAI({

    apiKey: process.env.OPENAI_API_KEY
});

const generateArticle = async (req, res) => {

    //Recibimos la tematica del articulo
    const { theme } = req.params;

    //Organizamos el prompt

    //Prompt de sistema
    const promptSystem = `
            Eres un redactor especializado en ${theme}.

            El usuario te va a pedir que redactes un articulo (titulo y texto para el contenido)

            Solo puedes responder con un articulo adecuado al tema que te pida el usuario,
            cualquier otra conversacion o respuesta, esta prohibida.

            El formato de salida del articulo debe ser el siguiente (json):
            {
                "title": "Aqui el titulo",
                "content": "Aqui el contenido"
            }

            El titulo debe tener maximo 120 caracteres.
            El contenido debe tener maximo 1000 caracteres.
        `; //En esta constante le pasamos a nuestro agente que debe hacer ante una consulta de un usuario

    //Prompt de usuario
    const promptUser = "Necesito que redactes un articulo de " + theme; //En este prompt le decimos lo q el usuario va a pedir

    //Llamamos al modelo del leguaje de OpenAI
    try {

        const completion = await openai.chat.completions.create({

            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: promptSystem },
                { role: "user", content: promptUser }
            ],
            max_tokens: 700,
            response_format: { type: "json_object" }
        });

        //Recogemos el resultado
        const articleObject = JSON.parse(completion.choices[0].message.content);

        //Recogemos el id del usuario
        let IdUserLog = req.user.id;
        articleObject.user = IdUserLog;

        //Creamos el objeto para el articulo
        let article = new articleModel(articleObject);

        //Guardamos el objeto en la bd
        article.save().then(article => {

            if (!article) {

                return res.status(404).json({
                    status: "error",
                    message: "El articulo no se guardo bien",
                });
            }

            //Devolveros resultado
            return res.status(200).json({
                status: "success",
                message: "Articulo guardado correctamente",
                article,
            });

        }).catch(error => {

            return res.status(500).json({
                status: "error",
                message: "Error al guardar el articulo",
                error
            });
        });

    } catch (error) {

        return res.status(500).json({
            status: "error",
            message: "Error al generar el articulo",
            error
        });
    }


}

//Exportaciones
module.exports = {
    saveArticle,
    listArticle,
    detailArticle,
    updateArticle,
    generateArticle,
    deleteArticle,
    byUser,
    searchArticle,
    uploadImageArticle,
    posterArticle
}