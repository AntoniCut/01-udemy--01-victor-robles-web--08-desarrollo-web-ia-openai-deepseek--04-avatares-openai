/*
    --------------------------------------------------
    -----  /global.d.ts  --  /types/global.d.ts  -----
    --------------------------------------------------
*/


/// <reference lib="dom" />
/// <reference lib="es2022" />


/**
 * ----------------------------------------------------------------
 * -----  Tipos DOM extendidos para compatibilidad            -----
 * -----  (por si tu versión de lib.dom.d.ts no los incluye)  -----
 * ----------------------------------------------------------------
 */

interface HTMLHeaderElement extends HTMLElement { }
interface HTMLFooterElement extends HTMLElement { }
interface HTMLMainElement extends HTMLElement { }
interface HTMLNavElement extends HTMLElement { }
interface HTMLSectionElement extends HTMLElement { }
interface HTMLArticleElement extends HTMLElement { }
interface HTMLAsideElement extends HTMLElement { }
interface HTMLFigureElement extends HTMLElement { }
interface HTMLFigcaptionElement extends HTMLElement { }


/**
 * -----------------------------------------------
 * -----  Tipos globales para la aplicación  -----
 * -----------------------------------------------
 */

declare global {
    

    /**  -----  `Respuesta del endpoint de generación de avatares`  ----- */
    type GenerateImageResponse = {

        /** -----  Indica si la generación fue exitosa  ----- */
        success: boolean;

        /** -----  Url temporal de la imagen generada por OpenAI  ----- */
        imageUrl?: string;

        /** -----  Imagen generada en base64 (alternativa a imageUrl)  ----- */
        imageBase64?: string;

        /** -----  Mensaje de error genérico devuelto por la API  ----- */
        error?: string;

        /** -----  Detalle adicional del error (mensaje original de OpenAI)  ----- */
        details?: string;
    }


    /**  -----  `Cuerpo de la solicitud para generar un avatar`  ----- */
    type GenerateImageRequestBody = {

        /** -----  Categoría del avatar a generar (hombre, mujer, animal, objeto...)  ----- */
        category: string;
    }


    /**  -----  `Item de la respuesta de OpenAI con la imagen generada`  ----- */
    type OpenAIImageData = {

        /** -----  Url temporal de la imagen (cuando response_format es 'url')  ----- */
        url?: string;

        /** -----  Imagen en base64 (cuando response_format es 'b64_json')  ----- */
        b64_json?: string;

        /** -----  Prompt revisado por OpenAI  ----- */
        revised_prompt?: string;
    }


    /**  -----  `Respuesta cruda de la API de OpenAI de generación de imágenes`  ----- */
    type OpenAIImageResponse = {

        /** -----  Timestamp de creación de la imagen  ----- */
        created: number;

        /** -----  Array con las imágenes generadas  ----- */
        data: OpenAIImageData[];
    }


    /**  -----  `Estructura del response de error de axios/OpenAI`  ----- */
    type OpenAIErrorResponse = {

        /** -----  Status HTTP del error  ----- */
        status?: number;

        /** -----  Cuerpo de la respuesta de error  ----- */
        data?: {

            /** -----  Detalle del error devuelto por OpenAI  ----- */
            error?: {

                /** -----  Mensaje legible del error  ----- */
                message?: string;
            };
        };
    }


    /**  -----  `Tipo del error capturado en el catch (axios + Error)`  ----- */
    type OpenAIError = {

        /** -----  Response de axios si el error vino de una petición HTTP  ----- */
        response?: OpenAIErrorResponse;

        /** -----  Mensaje del error  ----- */
        message?: string;
    }
}


export { }
