# 1. Android Studio
☐ AVD Manager → Crear emulador API 36
☐ AGP 8.9.1 en android/build.gradle (project)
☐ gradle-wrapper.properties → gradle-8.14.3-all.zip

# 2. Build inicial
npm run build:pre
npx cap sync android

# 3. Pre
npm run build:pre
npx cap sync android
npx cap run android

# 4. live reload
npm start Terminal 1
npx cap run android --livereload-url=... --external

# NOTAS TÉCNICAS
A partir de Android 12 (API 31), Google cambió radicalmente la forma en que funcionan las pantallas de inicio (Splash Screens). Ya no es posible mostrar una imagen estática a pantalla completa (.png de 1080x1920) durante el arranque inicial del sistema debido a la introducción de la SplashScreen API.

Limitaciones de la nueva API:
Fondo Sólido: El sistema operativo solo permite un color de fondo plano (definido en windowSplashScreenBackground). No admite gradientes ni texturas.

Icono Centrado: En lugar de una imagen completa, Android toma un icono (generalmente el de la app o uno específico) y lo coloca en el centro exacto.

Contenedor Circular: El icono central se ajusta automáticamente a un contenedor circular. Cualquier diseño fuera de este "área segura" es recortado por el sistema.

