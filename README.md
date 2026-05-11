# App Seguimiento Personal Diario

Aplicacion web local, gratuita y sin frameworks para registrar rutina, habitos, gym, postura, tesis, clases, sueño, celular, ansiedad, energia, estado de animo y dolor de cabeza.

Funciona abriendo directamente:

```text
app/index.html
```

No necesita internet, servidor, base de datos ni cuentas externas.

## Estructura

```text
02.APP_SEGUIMIENTO/
├── app/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   ├── icon.svg
│   └── manifest.json
├── data/
│   └── exportaciones/
├── docs/
│   ├── MANUAL_USO.md
│   ├── apps_script.gs
│   ├── GOOGLE_SHEETS_FUTURO.md
│   ├── CELULAR_GITHUB_PAGES.md
│   └── proceso/
│       └── COMO_SE_CREO_LA_APP.md
└── README.md
```

## Como usar

1. Abre `app/index.html` con Chrome.
2. Llena el registro del dia.
3. Presiona `Guardar dia`.
4. Revisa `Dash` para una lectura rapida del sistema.
5. Revisa la vista `Semana` para ver el resumen de los ultimos 7 dias.
6. Revisa la vista `Historial` para consultar o eliminar registros.
7. Usa `Exportar CSV` para descargar un archivo compatible con Excel o Google Sheets.

## Guardado en Google Sheets

La app ya tiene una seccion `Google Sheets` en la pantalla `Hoy`.

Para activarla:

1. Crea un Google Sheet.
2. Entra a `Extensiones > Apps Script`.
3. Copia el contenido de `docs/apps_script.gs`.
4. Publica el script como aplicacion web.
5. Copia la URL terminada en `/exec`.
6. Pegala en la app, en `Google Sheets > URL de Apps Script`.
7. Presiona `Guardar URL`.

Desde ese momento, al presionar `Guardar dia`, el registro se guarda en Chrome y tambien se envia a Google Sheets.

El script de Sheets deja la hoja formateada con encabezados congelados, casillas para el checklist, colores de alerta y hora local en `savedAtLocal`.

## Donde se guardan los datos

Los datos se guardan primero en `localStorage` del navegador. Esto significa:

- Se quedan en el mismo navegador donde registras.
- Funcionan sin internet.
- No se suben a ningun servidor.
- Si borras los datos del navegador, se pueden perder.

Si configuras Google Sheets, tambien se envia una copia online. Si no hay conexion o falla Sheets, el guardado local se mantiene.

Por eso conviene exportar el CSV periodicamente y guardar una copia en:

```text
data/exportaciones/
```

El navegador no puede guardar automaticamente dentro de esa carpeta por seguridad, pero la carpeta ya queda preparada para organizar tus exportaciones.

## Reglas de calculo

- Cumplimiento diario: porcentaje del checklist marcado.
- Alerta dolor de cabeza: dolor mayor o igual a 7.
- Alerta ansiedad: ansiedad mayor o igual a 7.
- Alerta celular: horas de celular mayor o igual a 5.
- Buen sueño: horas de sueño mayor o igual a 7.
- Buen avance tesis: tesis mayor o igual a 40 minutos.
- Buen gym: gym marcado o minutos de gym mayor o igual a 30.

## Exportacion

El boton `Exportar CSV` descarga un archivo con nombre similar a:

```text
seguimiento_personal_2026-05-10.csv
```

Puedes abrirlo con Excel, LibreOffice Calc o Google Sheets.

## Instalacion en pantalla de inicio

La app incluye `manifest.json` para prepararla como app instalable. En celular, Chrome puede permitir `Añadir a pantalla de inicio`.

Nota: algunos navegadores no instalan apps desde archivos `file://`. Si eso ocurre, igual puedes usarla abriendo `index.html`, o mas adelante servir la carpeta con un servidor local simple.

## Version

Primera version local:

- HTML, CSS y JavaScript puro.
- Sin frameworks.
- Sin dependencias externas.
- Sin internet.
- Guardado local con `localStorage`.
- Exportacion CSV.

## Documentacion del proceso

Para entender como se creo la app desde cero, revisa:

```text
docs/proceso/COMO_SE_CREO_LA_APP.md
```

Para usarla desde el celular con GitHub Pages, revisa:

```text
docs/CELULAR_GITHUB_PAGES.md
```

URL publicada:

```text
https://cleversantiago.github.io/daily-personal-tracking-app/
```
