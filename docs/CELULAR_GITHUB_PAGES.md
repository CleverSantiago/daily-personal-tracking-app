# Usar la app desde el celular con GitHub Pages

Esta guia explica como publicar la carpeta `app/` en GitHub Pages para abrir la app desde Chrome en tu celular.

## Punto importante

GitHub Pages en plan gratuito funciona con repositorios publicos.

Segun la documentacion oficial de GitHub, GitHub Pages esta disponible en repositorios publicos con GitHub Free. Para publicar desde repositorios privados se necesita GitHub Pro, Team o Enterprise.

Ademas, una pagina publicada con GitHub Pages queda disponible por URL. Por eso la app no guarda tu URL de Apps Script dentro del codigo. Esa URL se pega manualmente en cada navegador y queda guardada solo en `localStorage`.

## Que vamos a publicar

Solo se publica la app:

```text
app/
├── index.html
├── styles.css
├── app.js
├── manifest.json
└── icon.svg
```

No se publican tus datos de Google Sheets.

## Flujo final

```text
Celular Chrome
    ↓
GitHub Pages
    ↓
Apps Script
    ↓
Google Sheets
```

## Paso 1: crear el repositorio en GitHub

1. Abre GitHub en Chrome:

```text
https://github.com
```

2. Clic en `+`.
3. Clic en `New repository`.
4. Nombre del repositorio:

```text
daily-personal-tracking-app
```

5. Visibilidad recomendada si usas GitHub Free:

```text
Public
```

Si tienes GitHub Pro, puedes elegir:

```text
Private
```

6. No marques `Add a README`.
7. No agregues `.gitignore`.
8. No agregues licencia.
9. Clic en `Create repository`.

## Paso 2: conectar este proyecto local con GitHub

Cuando GitHub te muestre la pagina del repo vacio, copia la URL HTTPS del repositorio.

Debe verse parecido a:

```text
https://github.com/TU_USUARIO/daily-personal-tracking-app.git
```

Luego abre PowerShell en esta carpeta:

```text
G:\Mi unidad\CLEVER_PERSONAL\01.CONTROL_DIARIO\02.APP_SEGUIMIENTO
```

Ejecuta:

```powershell
git remote add origin https://github.com/TU_USUARIO/daily-personal-tracking-app.git
git branch -M main
git push -u origin main
```

Si GitHub pide login, inicia sesion.

## Paso 3: activar GitHub Pages

En GitHub:

1. Entra al repositorio.
2. Ve a `Settings`.
3. En el menu izquierdo, entra a `Pages`.
4. En `Build and deployment`, busca `Source`.
5. Selecciona:

```text
GitHub Actions
```

6. Espera a que corra el workflow.

El workflow ya esta creado en:

```text
.github/workflows/pages.yml
```

Ese workflow publica la carpeta `app/`.

## Paso 4: obtener la URL de la app

Cuando termine la publicacion, GitHub Pages dara una URL parecida a:

```text
https://TU_USUARIO.github.io/daily-personal-tracking-app/
```

En este proyecto, la URL publicada es:

```text
https://cleversantiago.github.io/daily-personal-tracking-app/
```

Abre esa URL desde tu celular.

## Paso 5: conectar Sheets desde el celular

En el celular:

1. Abre la URL de GitHub Pages.
2. Baja a `Google Sheets`.
3. Presiona `Editar conexion`.
4. Pega la URL de Apps Script que termina en `/exec`.
5. Presiona `Guardar URL`.
6. Presiona `Enviar hoy a Sheets` para probar.

Importante: la URL se debe pegar una vez por navegador/dispositivo.

La laptop y el celular tienen `localStorage` diferente.

## Paso 6: uso diario

Desde el celular:

1. Abre la app.
2. Llena tus datos.
3. Presiona `Guardar dia`.

Eso guarda:

- En el celular, con `localStorage`.
- En Google Sheets, si la conexion esta guardada.

No necesitas presionar `Enviar hoy a Sheets` todos los dias.

## Paso 7: añadir a pantalla de inicio

En Chrome del celular:

1. Abre la app publicada.
2. Toca los tres puntos.
3. Toca `Añadir a pantalla principal`.
4. Confirma.

Asi la app queda como acceso directo.

## Si quieres repo privado

Tienes dos opciones:

1. Usar GitHub Pro y publicar GitHub Pages desde repo privado.
2. Usar otro hosting gratuito que acepte repo privado en plan gratis.

Para esta app, un repo publico no expone tus datos personales si no subes la URL de Apps Script ni archivos CSV.
