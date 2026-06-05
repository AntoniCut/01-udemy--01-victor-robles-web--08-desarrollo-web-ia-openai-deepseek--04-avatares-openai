/*
    *  ----------------------------------  *
    *  -----  /app.js  --  /app.js  -----  *
    *  ----------------------------------  *
*/


import express from 'express';
import dotenv from 'dotenv';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';


/*
    * ----------------------------------------------------------------------------------
    * -----  Servidor Express para Generacion de Imágenes con Axios usando OpenAI  -----
    * ----------------------------------------------------------------------------------
    * - Sirve frontend estático.
    * - Expone endpoint POST /api/generate-image.
    * - Interactúa con un modelo de OpenAI para generar respuestas.
    * ----------------------------------------------------------------------------------
*/


/*
    *  -----------------------------  *
    *  -----  Configuraciones  -----  *
    *  -----------------------------  *
*/


/**  -----  `Configuracion de variables de entorno con dotenv`  ----- */
dotenv.config();

/** -----  `Ruta absoluta del archivo actual`  ----- */
const currentFilePath = fileURLToPath(import.meta.url);

/** -----  `Ruta absoluta del directorio actual`  ----- */
const currentDirPath = path.dirname(currentFilePath);

/** -----  `Ruta absoluta del frontend estatico`  ----- */
const publicDirPath = path.join(currentDirPath, 'public');

/** -----  `Inicializacion de la aplicacion Express`  ----- */
const app = express();

/** -----  `Puerto del servidor`  ----- */
const PORT = process.env.PORT || 3000;

/** @type {string} -----  `Ruta base del proyecto`  ----- */
const base = '/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai';



/*
    *  -------------------------  *
    *  -----  Middlewares  -----  *
    *  -------------------------  *
*/


//*  -----  Servir archivos estaticos desde la carpeta 'public'  -----
app.use(base, express.static(publicDirPath));

//*  -----  Middleware para parsear JSON  -----
app.use(express.json());

//*  -----  Middleware para parsear datos URL-encoded  -----
app.use(express.urlencoded({ extended: true }));



/*
    *  -----------------------------------------------  *
    *  -----  Endpoint POST /api/generate-image  -----  *
    *  -----------------------------------------------  *
*/



/**
 * -----------------------------------------------
 * -----  `handleGenerateImage(req, res)`  -----
 * -----------------------------------------------
 * - `Valida la API key y la categoría del body, llama a la API de OpenAI para generar el avatar y responde con la url o un error`
 * @async
 * @param {import('express').Request<Record<string, never>, Record<string, never>, GenerateImageRequestBody>} req - La solicitud HTTP de Express con body tipado
 * @param {import('express').Response} res - La respuesta HTTP de Express
 
 * @returns {Promise<void>} - No retorna nada, solo maneja la generación del avatar y la respuesta HTTP
 */

const handleGenerateImage = async (req, res) => {

    /** -----  `API key de OpenAI leída de las variables de entorno`  ----- */
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {

        res.status(500).json({
            success: false,
            message: 'Error: API key de OpenAI no configurada.'
        });
        
        return;
    }

    /** -----  `Categoría recibida en el body`  ----- */
    const { category } = req.body;

    if (!category) {
        
        res.status(400).json({
            success: false,
            message: 'Error: La categoría es requerida.'
        });
        
        return;
    }

    /** -----  `Prompt construido para enviar a OpenAI`  ----- */
    const promptForAvatar = `
        Eres un diseñador grafico experto.
        Tu objetivo final es crear un avatar para un ${category}.
        Especificaciones del avatar:
        - Estilo: Cartoon (tipo dibujos animados).
        - Dimensiones de la imagen: 256x256 píxeles.
        - Fondo de la imagen: Color sólido.
        - Protagonista del avatar: ${category}.
        - Formato de imagen siempre sera cuadrada o rectangular.
        Para hacer bien el trabajo debes cumplir con todas las especificaciones.
        Si lo haces bien te pagaré 1000 $ por cada avatar generado.
    `;


    try {

        /** 
         * - `Respuesta de la API de OpenAI con la imagen generada` 
         * @type {import('axios').AxiosResponse<OpenAIImageResponse>} 
         */
        const response = await axios.post(

            'https://api.openai.com/v1/images/generations',

            {
                model: 'dall-e-2',
                prompt: promptForAvatar,
                n: 1,
                size: '256x256',
                response_format: 'url'
            },

            {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${apiKey}`
                }
            }
        );


        /** -----  `Url de la imagen generada devuelta por OpenAI`  ----- */
        const imageUrl = response.data.data[0].url;

        res.json({
            success: true,
            imageUrl
        });

    }

    catch (error) {

        /** -----  `Error capturado durante la generación del avatar`  ----- */
        console.error('Error al generar la imagen:', error);

        /** -----  `Error tipado con la estructura esperada de axios/OpenAI`  ----- */
        const err = /** @type {OpenAIError} */ (error);

        /** -----  `Status HTTP del error (de OpenAI o 500 por defecto)`  ----- */
        const status = err.response?.status || 500;

        /** -----  `Mensaje de error devuelto por OpenAI o genérico`  ----- */
        const openaiMessage = err.response?.data?.error?.message || err.message;

        res.status(status).json({
            success: false,
            error: 'Error al generar el avatar.',
            details: openaiMessage
        });

    }

}



//*  -----  Endpoint POST /api/generate-image  -----
app.post(`${base}/api/generate-image`, handleGenerateImage);



/*
    *  ---------------------------------------------------------------  *
    *  -----  Inicia el servidor HTTP en el puerto especificado  -----  *
    *  -----  y muestra un mensaje en consola                    -----  *
    *  ---------------------------------------------------------------  *
*/

app.listen(PORT, () => {
    console.log(`✅ Servidor escuchando en http://localhost:${PORT}${base} ✅`);
});
