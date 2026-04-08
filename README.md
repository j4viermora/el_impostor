# 🕵️ El Impostor

Juego de fiesta donde un grupo de jugadores se pasa un dispositivo. Cada jugador ve en secreto si es **impostor** o una **palabra secreta**. Luego todos discuten y votan para descubrir quién miente.

## Requisitos

- [Node.js](https://nodejs.org/) v16 o superior (solo para el servidor local y Capacitor)
- Navegador moderno (Chrome, Safari, Firefox)

## Levantar el proyecto

### Opción 1: Abrir directamente

Abre `index.html` en tu navegador. Así de simple.

### Opción 2: Servidor local

```bash
# Instalar dependencias
npm install

# Levantar servidor
npx serve .
```

Se abrirá en `http://localhost:3000`.

## Cómo jugar

1. Toca **Nueva Partida**.
2. Agrega los nombres de los jugadores (mínimo 3).
3. Configura el número de impostores y elige una categoría.
4. Toca **Iniciar Juego**.
5. Cada jugador toma el dispositivo y toca la carta para ver su rol en secreto:
   - **Jugador normal**: ve la palabra secreta.
   - **Impostor**: ve que es el impostor (no conoce la palabra).
6. Todos discuten dando pistas sobre la palabra sin revelarla directamente. El impostor intenta pasar desapercibido.
7. Voten para descubrir al impostor.
8. Toca **Revelar Impostores** para ver el resultado.

## Persistencia

El juego guarda el estado en `localStorage`. Si cierras el navegador y vuelves a abrir, aparecerá el botón **Continuar Partida** para retomar donde quedaste. Solo se pierde el estado si tocas **Reiniciar Todo**.

## Estructura del proyecto

```
el_impostor/
├── index.html              # Aplicación (SPA)
├── manifest.json           # PWA manifest
├── package.json
├── capacitor.config.json   # Configuración de Capacitor
├── css/
│   └── styles.css          # Estilos (mobile-first, dark theme)
└── js/
    ├── words.js            # Banco de palabras por categoría
    ├── storage.js          # Persistencia con localStorage
    ├── game.js             # Lógica del juego
    ├── ui.js               # Manejo de pantallas y DOM
    └── app.js              # Inicialización y eventos
```

## App móvil con Capacitor

### Instalación de Capacitor

```bash
npm install @capacitor/core @capacitor/cli
npx cap init "El Impostor" com.elimpostor.app --web-dir .
```

> El archivo `capacitor.config.json` ya viene preconfigurado, así que puedes saltarte el `cap init` si no lo modificaste.

### Android

```bash
# Agregar plataforma Android
npm install @capacitor/android
npx cap add android

# Sincronizar archivos web con el proyecto nativo
npx cap sync android

# Abrir en Android Studio
npx cap open android
```

Desde Android Studio puedes compilar el APK o correrlo en un emulador/dispositivo conectado.

### iOS

```bash
# Agregar plataforma iOS (requiere macOS con Xcode)
npm install @capacitor/ios
npx cap add ios

# Sincronizar archivos web con el proyecto nativo
npx cap sync ios

# Abrir en Xcode
npx cap open ios
```

Desde Xcode puedes compilar y correr en un simulador o dispositivo físico.

### Actualizar la app después de cambios

Cada vez que modifiques archivos HTML, CSS o JS:

```bash
npx cap sync
```

Esto copia los archivos web al proyecto nativo.

## Categorías de palabras

| Categoría   | Ejemplos                              |
| ----------- | ------------------------------------- |
| Animales    | Perro, Elefante, Delfín, Pingüino    |
| Comida      | Pizza, Tacos, Sushi, Empanada        |
| Países      | Argentina, Japón, Egipto, Brasil     |
| Deportes    | Fútbol, Tenis, Surf, Boxeo           |
| Profesiones | Médico, Astronauta, Chef, Bombero    |
| Objetos     | Teléfono, Guitarra, Espejo, Paraguas |
| Películas   | Matrix, Coco, Shrek, Star Wars       |
| Lugares     | Playa, Hospital, Aeropuerto, Cueva   |

También puedes escribir una **palabra personalizada** en la configuración.

## Tecnologías

- HTML, CSS y JavaScript vanilla (sin frameworks ni dependencias)
- localStorage para persistencia
- PWA-ready (manifest.json incluido)
- Capacitor para compilar como app nativa
