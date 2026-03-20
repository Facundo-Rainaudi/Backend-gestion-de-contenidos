const validator = require("validator");

const validateUser = (params, withPassword = true) => {

    let validation = false;

    //Validamos el nombre
    let name = !validator.isEmpty(params.name) && 
                validator.isLength(params.name, {min: 3, max: 50}) && 
                validator.isAlpha(params.name, "es-ES");

    //Validamos el apellido
    let surname = !validator.isEmpty(params.surname) && 
                validator.isLength(params.surname, {min: 3, max: 70}) && 
                validator.isAlpha(params.surname.replace(/\s/g, ""), "es-ES"); //El apellido puede contener espacios, por lo que se eliminan los espacios antes de validar que solo contenga letras

    //Validamos el nick
    let nick = !validator.isEmpty(params.nick) && 
                validator.isLength(params.nick, {min: 2, max: 60});
                
    //Validamos el email
    let email = !validator.isEmpty(params.email) && 
                validator.isEmail(params.email);

    //Validamos la contraseña
    let password = true; //Si no se requiere la contraseña, se considera que la validación de la contraseña es correcta

    if(withPassword){ //Si se requiere la contraseña, se valida la contraseña, si no se requiere, no se valida la contraseña y se considera que es correcta
        let password = !validator.isEmpty(params.password) && 
                        validator.isLength(params.password, {min: 6, max: 100});
    }
    
    //Comprobamos q todo se cumpla
    if(!name || !surname || !nick || !email || !password){

        throw new Error("No se ha superado la validacion");

    }else{
        console.log("Validacion superada");

        validation = true;
    }

    return validation;
};

module.exports = validateUser;