# Nives 2.15.0 — parche web_search

Adaptación del paquete HomeMind 0.19.3 guardado en octubre de 2026.
Origen: hoornet/nives v2.15.0, servidor @home-mind/server 0.24.0.
Solo modifica el JavaScript compilado de openai-client y agrega un módulo aislado.
No cambia el motor de memoria, las herramientas existentes, AI Task, vision, HA ni datos persistentes.

La descripción de la herramienta solicita uso exclusivo por petición explícita del usuario (sin filtro rígido). Tope: una invocación por turno, una llamada de herramienta alojada y 900 tokens de salida; timeout 25 segundos, sin reintentos. La búsqueda auxiliar usa gpt-4.1, como en el parche anterior. Se mantiene el modelo principal sin modificaciones. Solo aparece con el proveedor OpenAI oficial. La salida incluye fuentes y se pide citarlas. Esto genera costes adicionales de OpenAI.

## Construcción (sin interrumpir producción)

1. Copiar el ZIP a un directorio de trabajo en el NAS y descomprimirlo.
2. Verificar que la app Nives usa nives-server:2.15.0 y que se conservará el volumen de datos y la configuración. Guardar una copia local del YAML actual de la app; contiene posibles secretos, no compartirla.
3. En el directorio descomprimido ejecutar bash build.sh como administrador TrueNAS. El script preserva la imagen original con una etiqueta independiente, construye una nueva imagen y verifica sintaxis e importación. No toca el contenedor activo.
4. En Apps > Nives > Editar, reemplazar únicamente el valor image del servicio server por nives-server:2.15.0-websearch. No cambiar volúmenes, entorno, puertos, token ni otras opciones. Si existe política de descarga, conservar el uso de imagen local.
5. Guardar, esperar que esté RUNNING y verificar /api/health, logs sin errores y acceso desde Assist. Una pausa corta del servicio durante el redeploy es esperable.
6. Probar una consulta normal (sin búsqueda); después una sola consulta explícita, por ejemplo "Buscá en Internet una noticia reciente de tecnología y citá la fuente". Verificar que la respuesta incluye una fuente y el log registra [web_search] completed únicamente para la segunda. Confirmar memoria continua y AI Task si hay alguna anomalía.

## Reversión

Si el despliegue o la búsqueda falla, editar la app y restaurar únicamente la etiqueta nives-server:2.15.0 (o nives-server:2.15.0-pre-websearch). Los datos siguen en el mismo volumen. No borrar el respaldo ni los volúmenes.

## Validación local realizada

Tests simulados de resultado, citas, límite de una llamada, error y rechazo de endpoint no oficial. Prueba de aplicación del parche sobre JavaScript obtenido del código fuente exacto de v2.15.0 mediante stripTypeScriptTypes de Node 24; comprobaciones de sintaxis y script shell. No se ha compilado sobre la imagen real de TrueNAS ni ejecutado una petición real a OpenAI. La compilación Docker aborta si alguna ancla o la versión esperada no coincide.
