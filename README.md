# Clima Bot

Mini aplicación móvil para configurar un aire acondicionado y enviar la selección por email. El acceso requiere únicamente el PIN configurado.

## Configuración

- PIN válido: `2241`
- Email destinatarios: `analiamancuso@live.com`, `kbalaguer@gmail.com`
- Servicio de entrega: `FormSubmit`
- Opciones: Frío, Calor, Ventilación y Dry
- Intensidad: Baja, Moderada y Alta
- Temperatura: 20–24 °C

Los valores se pueden cambiar en `src/main.ts`.

## Desarrollo

```bash
npm install
npm run dev
```

## Producción

```bash
npm run build
npm run preview
```

## GitHub Pages

La configuración de Vite usa `/bot/` como ruta base. Para publicarla:

1. Subí el proyecto a `https://github.com/AnaliaMancuso/bot`.
2. Subí la rama como `main`.
3. Activá GitHub Pages en **Settings → Pages** y elegí **GitHub Actions** como fuente.
4. El workflow incluido construirá y desplegará automáticamente cada cambio.

URL esperada: `https://analiamancuso.github.io/bot/`

## QR

Usá la URL final de GitHub Pages para generar un código QR desde cualquier generador QR. Al escanearlo, el usuario llegará directamente a la aplicación.
