const validator = require("validator");

const validateArticle = (params) => {

    let validation = false;

    //Validamos el titulo
    let title = !validator.isEmpty(params.title) &&
        validator.isLength(params.title, { min: 5, max: 150 });

    //Validamos el contenido
    let content = !validator.isEmpty(params.content) &&
        validator.isLength(params.content, { min: 5 });

    //Comprobamos q todo se cumpla
    if (!title || !content) {

        throw new Error("No se ha superado la validacion");

    } else {
        console.log("Validacion superada");

        validation = true;
    }

    return validation;
};

module.exports = validateArticle;