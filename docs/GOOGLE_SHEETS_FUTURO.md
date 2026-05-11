# Guia: conectar con Google Sheets

La app ya esta preparada para enviar datos a Google Sheets mediante Google Apps Script.

El guardado local en `localStorage` sigue activo como respaldo. Sheets se usa como copia online cuando configuras la URL del script.

## Que falta hacer

Falta crear y publicar tu propio Apps Script, porque esa URL depende de tu cuenta de Google.

Necesitas:

- Un Google Sheet.
- Un Apps Script pegado dentro de ese Sheet.
- Una implementacion publicada como aplicacion web.
- Pegar la URL `/exec` en la app.

## Paso 1: crear el Google Sheet

1. Abre Google Sheets.
2. Crea una hoja nueva.
3. Ponle un nombre, por ejemplo:

```text
Seguimiento Personal Diario
```

No necesitas crear columnas manualmente. El script las crea en la primera fila.

## Paso 2: abrir Apps Script

Dentro del Google Sheet:

1. Ve a `Extensiones`.
2. Entra a `Apps Script`.
3. Borra el codigo inicial si aparece.
4. Copia y pega el contenido de:

```text
docs/apps_script.gs
```

## Paso 3: publicar como aplicacion web

En Apps Script:

1. Presiona `Implementar`.
2. Elige `Nueva implementacion`.
3. En tipo, selecciona `Aplicacion web`.
4. Configura:
   - Ejecutar como: `Yo`.
   - Quien tiene acceso: `Cualquier persona`.
5. Presiona `Implementar`.
6. Autoriza los permisos.
7. Copia la URL de la aplicacion web.

La URL debe verse parecido a esto:

```text
https://script.google.com/macros/s/AKfycb.../exec
```

Debe terminar en `/exec`.

## Paso 4: conectar la app

1. Abre `app/index.html`.
2. Baja a la seccion `Google Sheets`.
3. Pega la URL `/exec`.
4. Presiona `Guardar URL`.
5. Presiona `Enviar hoy a Sheets` para probar.
6. Revisa tu Google Sheet.

Despues de eso, cada vez que presiones `Guardar dia`, la app guardara en Chrome y enviara el registro a Sheets.

## Como evita duplicados

El script busca la fecha en la columna `fecha`.

- Si la fecha ya existe, actualiza esa fila.
- Si la fecha no existe, agrega una fila nueva.

Asi puedes corregir el registro del mismo dia sin llenar la hoja de duplicados.

## Columnas creadas

```text
fecha
dormi_antes_2330
fui_gym
hice_postura_movilidad
entre_clases
avance_tesis_check
trabaje_sin_distraerme
no_sali_fiesta
no_abuse_celular
tome_agua
comi_bien
horas_sueno
minutos_gym
minutos_postura
minutos_tesis
horas_celular
dolor_cabeza
anxiety
energia
estado_animo
cumplimiento_diario
comentario
guardado_utc
guardado_local
```

El script tambien aplica formato automatico:

- Encabezado congelado.
- Primera columna congelada.
- Checklist como casillas.
- Comentarios con ajuste de texto.
- Colores de alerta para celular, dolor, ansiedad, energia y cumplimiento.
- Hora local en `savedAtLocal`.

## Nota de seguridad

La opcion `Cualquier persona` permite que la app local envie datos sin iniciar sesion desde el archivo `index.html`.

Guarda la URL privada. Cualquier persona con esa URL podria enviar filas a tu hoja.

## Si no aparece en Sheets

Revisa:

- Que la URL pegada termine en `/exec`.
- Que hayas autorizado permisos en Apps Script.
- Que la implementacion tenga acceso `Cualquier persona`.
- Que estes conectado a internet.
- Que hayas actualizado la implementacion si editaste el script despues de publicarlo.

## Si actualizas el script despues de publicar

Cada cambio en Apps Script necesita una nueva version de implementacion.

1. Guarda el script.
2. Ve a `Implementar > Gestionar implementaciones`.
3. En tu aplicacion web, clic en el lapiz.
4. En `Version`, elige `Nueva version`.
5. Clic en `Implementar`.

La URL `/exec` normalmente se mantiene igual.
