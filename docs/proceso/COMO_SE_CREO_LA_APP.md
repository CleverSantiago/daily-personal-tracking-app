# Como se creo esta app desde cero

Este documento explica, en orden, que se hizo para crear la app de seguimiento personal diario.

La idea principal fue construir una app simple, gratuita y local primero, y luego conectarla a Google Sheets como base de datos online.

## 1. Carpeta base del proyecto

Todo se hizo dentro de esta ruta:

```text
G:\Mi unidad\CLEVER_PERSONAL\01.CONTROL_DIARIO\02.APP_SEGUIMIENTO
```

Esa carpeta funciona como raiz del proyecto.

## 2. Estructura creada

Se creo esta estructura:

```text
02.APP_SEGUIMIENTO/
├── app/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── manifest.json
│   └── icon.svg
├── data/
│   └── exportaciones/
├── docs/
│   ├── MANUAL_USO.md
│   ├── GOOGLE_SHEETS_FUTURO.md
│   ├── apps_script.gs
│   └── proceso/
│       └── COMO_SE_CREO_LA_APP.md
└── README.md
```

## 3. Para que sirve cada parte

`app/index.html`

Es la pantalla de la app. Ahi estan las secciones principales:

- Registro de hoy.
- Resumen semanal.
- Historial.
- Conexion con Google Sheets.

`app/styles.css`

Controla el diseño visual:

- Estilo oscuro/claro.
- Tarjetas.
- Botones grandes.
- Diseño responsive para celular.
- Colores de alerta.

`app/app.js`

Es la logica de la app:

- Crea el checklist.
- Lee los campos numericos.
- Calcula cumplimiento diario.
- Guarda en `localStorage`.
- Muestra resumen semanal.
- Muestra historial.
- Exporta CSV.
- Envia datos a Google Sheets cuando hay URL configurada.

`app/manifest.json`

Prepara la app para poder usarla como app instalable o acceso desde pantalla de inicio.

`docs/apps_script.gs`

Es el codigo que se pega en Google Apps Script para recibir datos desde la app y guardarlos en Google Sheets.

## 4. Primera version: app local

Primero se creo una app que funcionara sin internet.

La app guarda los registros en:

```text
localStorage del navegador
```

Eso significa:

- Guarda en Chrome.
- No necesita servidor.
- No necesita base de datos externa.
- Si borras datos del navegador, se pueden perder.

Por eso tambien se agrego exportacion CSV.

## 5. Pantallas creadas

### Pantalla Hoy

Permite registrar:

- Checklist de habitos.
- Horas de sueño.
- Minutos de gym.
- Minutos de postura.
- Minutos de tesis.
- Horas de celular.
- Dolor de cabeza.
- Ansiedad.
- Energia.
- Estado de animo.
- Comentario del dia.

Botones:

- Guardar dia.
- Limpiar formulario.
- Exportar CSV.
- Ver resumen semanal.
- Enviar hoy a Sheets.

### Pantalla Semana

Calcula los ultimos 7 dias:

- Dias registrados.
- Total minutos de tesis.
- Dias de gym.
- Promedio de sueño.
- Promedio de ansiedad.
- Promedio de energia.
- Promedio de dolor de cabeza.
- Dias con celular alto.
- Cumplimiento general.

### Pantalla Historial

Muestra todos los registros guardados y permite eliminar un registro.

## 6. Reglas de calculo

La app calcula:

```text
cumplimiento_diario = checklist marcado / total checklist * 100
```

Alertas:

- Dolor de cabeza alto: `dolor_cabeza >= 7`.
- Ansiedad alta: `ansiedad >= 7`.
- Celular alto: `horas_celular >= 5`.
- Buen sueño: `horas_sueno >= 7`.
- Buen avance de tesis: `minutos_tesis >= 40`.
- Buen gym: `fui_gym` marcado o `minutos_gym >= 30`.

## 7. Exportacion CSV

Se agrego el boton:

```text
Exportar CSV
```

Ese boton descarga un archivo `.csv` que puede abrirse con:

- Excel.
- Google Sheets.
- LibreOffice Calc.

La carpeta preparada para guardar copias es:

```text
data/exportaciones/
```

## 8. Conexion con Google Sheets

Despues se agrego Google Sheets porque querias que los datos no se queden solo en Chrome.

Se creo en Google Drive:

```text
02.APP_SEGUIMIENTO/database/daily_personal_tracking_db
```

Ese archivo de Google Sheets funciona como base de datos.

Dentro del Sheet, la pestaña principal se llama:

```text
Registros
```

## 9. Apps Script

Dentro del Google Sheet se abrio:

```text
Extensiones > Apps Script
```

Y se pego el codigo de:

```text
docs/apps_script.gs
```

Ese script hace esto:

- Crea o usa la hoja `Registros`.
- Crea encabezados en español.
- Recibe datos desde la app.
- Si la fecha ya existe, actualiza esa fila.
- Si la fecha no existe, crea una nueva fila.
- Formatea la hoja.
- Usa casillas para el checklist.
- Agrega colores de alerta.
- Guarda hora UTC y hora local.

## 10. Publicacion del Apps Script

El Apps Script se publico como:

```text
Aplicacion web
```

Configuracion usada:

```text
Ejecutar como: Yo
Usuarios con acceso: Cualquiera
```

Eso genero una URL parecida a:

```text
https://script.google.com/macros/s/.../exec
```

Esa URL es la conexion entre la app local y Google Sheets.

## 11. Conexion dentro de la app

En la app se agrego una seccion:

```text
Google Sheets
```

Ahi se pega la URL `/exec`.

La app guarda esa URL en:

```text
localStorage
```

Por eso no tienes que pegarla cada vez.

Actualmente la URL queda oculta por seguridad visual. Solo aparece si presionas:

```text
Editar conexion
```

## 12. Como funciona ahora

Flujo normal diario:

1. Abres `app/index.html`.
2. Llenas tus datos.
3. Presionas `Guardar dia`.
4. La app guarda localmente en Chrome.
5. Si Google Sheets esta conectado, tambien envia el registro a Sheets.

No necesitas presionar siempre `Enviar hoy a Sheets`.

Ese boton sirve para:

- Probar la conexion.
- Reenviar manualmente el dia actual.
- Reintentar si antes no habia internet.

## 13. Por que se mantiene localStorage

Aunque ya existe Google Sheets, se mantiene `localStorage` porque sirve como respaldo.

Si un dia:

- No hay internet.
- Google falla.
- Apps Script tarda.

La app igual guarda localmente.

Luego puedes presionar:

```text
Enviar hoy a Sheets
```

## 14. Columnas actuales en Google Sheets

Las columnas quedaron en español y en formato de programacion:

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
ansiedad
energia
estado_animo
cumplimiento_diario
comentario
guardado_utc
guardado_local
```

Se uso `snake_case` y sin tildes porque es mas estable para datos, formulas, CSV y programacion.

## 15. Archivos mas importantes si quieres modificar algo

Para cambiar textos, campos o botones:

```text
app/index.html
```

Para cambiar colores, tamaños o apariencia:

```text
app/styles.css
```

Para cambiar calculos, guardado, resumen o Sheets:

```text
app/app.js
```

Para cambiar como se guarda en Google Sheets:

```text
docs/apps_script.gs
```

## 16. Cuidado importante

Si cambias `docs/apps_script.gs`, debes actualizar Apps Script:

1. Copiar el nuevo codigo.
2. Pegarlo en Apps Script.
3. Guardar.
4. Ir a `Implementar > Gestionar implementaciones`.
5. Editar la implementacion.
6. Crear `Nueva version`.
7. Implementar.

Si no haces eso, Google Sheets seguira usando la version anterior.

## 17. Resumen corto

Esta app tiene dos capas:

```text
Frontend local:
app/index.html + app/styles.css + app/app.js
```

```text
Base de datos online:
Google Sheets + Apps Script
```

El frontend funciona aunque no haya internet.

Google Sheets funciona como respaldo online cuando la conexion esta configurada.
