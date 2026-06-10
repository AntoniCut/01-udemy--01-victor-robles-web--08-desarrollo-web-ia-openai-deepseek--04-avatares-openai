/*
    *  -----------------------------------------------------  *
    *  -----  /main.js  --  /public/assets/js/main.js  -----  *
    *  -----------------------------------------------------  *
*/


(() => {


    /** @type {string} -----  `Ruta base del proyecto`  ----- */
    const base = '/victor-robles-web/08-desarrollo-web-ia-openai-deepseek-javascript-nodejs/04-avatares-openai';


    //  -----  Referencias al DOM  -----

    /** @type {HTMLButtonElement | null} -----  `botón de generación`  ----- */
    const $btnGenerate = document.querySelector('.btn-generate');

    /** @type {HTMLDivElement | null} -----  `contenedor del avatar`  ----- */
    const $avatarBox = document.querySelector('.avatar-box');

    /** @type {HTMLSpanElement | null} -----  `indicador de carga`  ----- */
    const $loading = document.querySelector('.loading');

    /** @type {HTMLSpanElement | null} -----  `texto placeholder`  ----- */
    const $placeholder = document.querySelector('.placeholder');

    /** @type {HTMLSelectElement | null} -----  `selector de categoría`  ----- */
    const $categorySelector = document.querySelector('.category-selector');

    /** @type {HTMLImageElement | null} -----  `imagen del avatar`  ----- */
    const $avatarImage = document.querySelector('.avatar-image');


    //  -----  Validacion de elementos del DOM  -----
    if (!$btnGenerate || !$avatarBox || !$loading || !$placeholder || !$categorySelector || !$avatarImage) {
        console.error('No se encontraron los elementos necesarios en el DOM.');
        return;
    }


    //  -----  Estado inicial: ocultar loader y avatar  -----
    $loading.style.display = 'none';
    $avatarImage.classList.remove('is-visible');



    /**
     * ----------------------------------------
     * -----  `handleAvatarGeneration()`  -----
     * ----------------------------------------
     * - `Lee la categoría seleccionada, llama al backend para generar el avatar y muestra el resultado o un error`
     * @async
     * @returns {Promise<void>} - No retorna nada, solo maneja la generación del avatar y la actualización del DOM
     */
    
    const handleAvatarGeneration = async () => {


        /** -----  `Categoría seleccionada por el usuario`  ----- */
        const category = $categorySelector.value.trim();

        if (!category) {
            alert('Por favor, selecciona una categoría para generar el avatar.');
            return;
        }

        //  -----  Ocultar estados anteriores  -----
        $placeholder.style.display = 'none';
        $avatarImage.classList.remove('is-visible');

        //  -----  Mostrar el indicador de carga con animación de puntos  -----
        $loading.style.display = 'block';
        $loading.textContent = 'Generando.';

        /** @type {number} - `contador de puntos para la animación de "Generando..."` */
        let dots = 1;

        /** @type {ReturnType<typeof setInterval> | undefined} - `intervalo que actualiza los puntos del mensaje "Generando..."` */
        const typingInterval = setInterval(() => {

            //  -----  Ciclar entre 1, 2 y 3 puntos  -----
            dots = (dots % 3) + 1;

            //  -----  Actualizar el texto del mensaje "Generando..." con los puntos correspondientes  -----
            $loading.textContent = `Generando${'.'.repeat(dots)}`;

        }, 500);


        //  -----  Enviar la solicitud al backend  -----
        try {


            /** -----  `Respuesta HTTP de la API de generación de avatares`  ----- */
            const response = await fetch(`${base}/api/generate-image`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ category })
            });


            /** @type {GenerateImageResponse} - `Datos parseados de la respuesta del backend` */
            const data = await response.json();


            //  -----  Manejo de errores  -----
            if (!response.ok || !data.success) {
                
                /** -----  `Mensaje de error de la respuesta`  ----- */
                const errorMessage = data.error || 'Error al generar el avatar.';
                alert(`Error: ${errorMessage}`);
                return;
            }


            /** -----  `Url de la imagen generada en la respuesta`  ----- */
            const imageUrl = data.imageUrl;

            /** -----  `Imagen generada en base64`  ----- */
            const imageBase64 = data.imageBase64;

            if (!imageUrl && !imageBase64) {
                alert('No se recibió la imagen del servidor.');
                return;
            }

            //  -----  Mostrar el avatar generado  -----
            $avatarImage.src = imageUrl || `data:image/png;base64,${imageBase64}`;
            $avatarImage.alt = `Avatar de ${category}`;
            $avatarImage.classList.add('is-visible');

        }

        catch (error) {

            /** -----  `Error capturado durante la generación del avatar`  ----- */
            console.error('Error al generar el avatar:', error);
            alert('Ocurrió un error al generar el avatar. Por favor, intenta nuevamente.');

        }

        finally {

            //  -----  Detener la animación de puntos  -----
            clearInterval(typingInterval);

            //  -----  Ocultar el indicador de carga  -----
            $loading.style.display = 'none';

            //  -----  Si no hay avatar visible, mostrar el placeholder  -----
            if (!$avatarImage.classList.contains('is-visible')) {
                $placeholder.style.display = 'block';
            }

        }

    }



    //  -----  Evento click para generar avatar  -----
    $btnGenerate.addEventListener('click', handleAvatarGeneration);



})();
