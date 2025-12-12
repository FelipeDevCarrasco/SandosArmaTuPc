<div align="center">
  <img src="https://sandos.cl/logo-new.png" alt="Sandos Logo" width="200"/>
  
  # Sandos Store - Versión Local
  
  **Versión local de desarrollo de [www.sandos.cl](https://www.sandos.cl)**
  
  [![Website](https://img.shields.io/badge/Website-www.sandos.cl-red)](https://www.sandos.cl)
  [![Status](https://img.shields.io/badge/Status-Development-yellow)](https://github.com)
</div>

---

## 📋 Descripción

Este repositorio contiene la versión local de desarrollo del sitio web de **Sandos Store**, una tienda especializada en tecnología y gaming en Chile. El proyecto incluye todas las funcionalidades del sitio web oficial, permitiendo desarrollo, pruebas y mejoras en un entorno local.

### 🎯 Características Principales

- 🛒 **E-commerce completo** con carrito de compras y checkout
- 📱 **Diseño responsive** optimizado para móviles y desktop
- 🎮 **Catálogo de productos** de tecnología y gaming
- 🏢 **Sección empresarial** con formularios de contacto
- 🔍 **Sistema de búsqueda** y filtros avanzados
- 👤 **Gestión de usuarios** y cuentas
- 📊 **Integración con analytics** (Google Analytics, Facebook Pixel)

---

## 🚀 Tecnologías Principales

### Frontend
- **HTML5** - Estructura semántica
- **CSS3** - Estilos y diseño responsive
- **JavaScript (ES6+)** - Interactividad y lógica del cliente
- **Bootstrap 5.3.0** - Framework CSS para diseño responsive
- **jQuery 3.6.0** - Manipulación del DOM y AJAX

### Librerías y Plugins
- **Slick Carousel 1.8.1** - Carruseles y sliders
- **AOS (Animate On Scroll)** - Animaciones al hacer scroll
- **GLightbox** - Galería de imágenes y lightbox
- **Font Awesome 6.4.0** - Iconografía
- **Bootstrap Icons 1.10.0** - Iconos adicionales
- **Axios** - Cliente HTTP para peticiones AJAX
- **Typeahead.js** - Autocompletado en búsquedas
- **Tippy.js** - Tooltips y popovers

### Integraciones
- **Google Analytics** - Análisis de tráfico
- **Google Tag Manager** - Gestión de tags
- **Facebook Pixel** - Tracking de conversiones
- **Google Ads** - Publicidad y remarketing

### Herramientas de Desarrollo
- **Google Fonts (PT Sans)** - Tipografía
- **Themify Icons** - Iconos personalizados
- **Feather Icons** - Iconos SVG

---

## 📁 Estructura del Proyecto

```
Sandos-WebSite-2025/
│
├── assets/                 # Recursos estáticos
│   ├── css/              # Estilos de iconos
│   ├── fonts/            # Fuentes personalizadas
│   ├── images/           # Imágenes de categorías y herramientas
│   └── js/               # Scripts de utilidades
│
├── carro/                # Páginas del carrito
│   └── checkout.html     # Página de checkout
│
├── collection-banner/    # Banners de colecciones
│
├── css/                  # Hojas de estilo principales
│   ├── empresas.css     # Estilos para sección empresarial
│   └── siteApp.css      # Estilos principales de la aplicación
│
├── data/                 # Datos y configuraciones
│   └── sandosnosotros.js
│
├── empresas/             # Recursos de la sección empresarial
│   ├── aos.css/js       # Animaciones
│   ├── glightbox.min.*  # Galería de imágenes
│   └── final4.js        # Scripts específicos
│
├── fotos/                # Imágenes de productos
│   └── [ID_PRODUCTO]/   # Imágenes organizadas por producto
│
├── js/                   # Scripts principales
│   ├── siteApp.js       # Lógica principal de la aplicación
│   ├── sandos.js        # Funcionalidades específicas
│   └── test.js          # Scripts de prueba
│
├── producto/             # Páginas individuales de productos
│
├── public/               # Recursos públicos
│   ├── fontawesome-free-6.6.0-web/  # Font Awesome local
│   └── js/               # Scripts públicos
│
└── *.html               # Páginas principales del sitio
    ├── index.html        # Página de inicio
    ├── empresas.html     # Sección empresarial
    ├── carro.html        # Carrito de compras
    ├── contacto.html     # Contacto
    └── ...
```

---

## 🛠️ Instalación y Uso

### Requisitos Previos

- Un servidor web local (Apache, Nginx, o servidor de desarrollo)
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/tu-usuario/Sandos-WebSite-2025.git
   cd Sandos-WebSite-2025
   ```

2. **Configurar servidor local**

   **Opción A: Usando Python (recomendado para desarrollo rápido)**
   ```bash
   # Python 3
   python -m http.server 8000
   
   # O Python 2
   python -m SimpleHTTPServer 8000
   ```

   **Opción B: Usando Node.js (http-server)**
   ```bash
   npm install -g http-server
   http-server -p 8000
   ```

   **Opción C: Usando PHP**
   ```bash
   php -S localhost:8000
   ```

3. **Abrir en el navegador**
   ```
   http://localhost:8000
   ```

### Configuración de APIs

Si necesitas conectar con APIs externas, asegúrate de configurar las URLs en los archivos JavaScript correspondientes:

- `js/siteApp.js` - Configuración principal
- `js/sandos.js` - Funcionalidades específicas

---

## 📄 Páginas Principales

| Página | Descripción |
|--------|-------------|
| `index.html` | Página principal con catálogo de productos |
| `empresas.html` | Sección empresarial con formularios de contacto |
| `carro.html` | Carrito de compras |
| `carro/checkout.html` | Proceso de checkout |
| `contacto.html` | Formulario de contacto general |
| `micuenta.html` | Gestión de cuenta de usuario |
| `producto/*.html` | Páginas individuales de productos |
| `componentes-*.html` | Páginas de categorías de componentes |

---

## 🎨 Personalización

### Estilos

Los estilos principales se encuentran en:
- `css/siteApp.css` - Estilos globales de la aplicación
- `css/empresas.css` - Estilos específicos de la sección empresarial

### Scripts

La lógica principal está en:
- `js/siteApp.js` - Funcionalidades principales
- `js/sandos.js` - Funcionalidades específicas de Sandos

---

## 🔧 Desarrollo

### Convenciones de Código

- **CSS**: Clases con prefijo `empresas_sandos_` para evitar conflictos
- **JavaScript**: ES6+ con funciones modulares
- **HTML**: Estructura semántica y accesible

### Notas Importantes

⚠️ **Este es un proyecto de desarrollo local. No incluye:**
- Configuración de base de datos
- APIs de backend
- Variables de entorno de producción
- Certificados SSL

---

## 📊 Analytics y Tracking

El proyecto incluye integración con:
- **Google Analytics** (ID: G-7816QYEM8R)
- **Google Tag Manager** (ID: GTM-TX6NTTTJ)
- **Facebook Pixel** (ID: 525212286267986)
- **Google Ads** (ID: AW-16582906462)

> ⚠️ En desarrollo local, estas integraciones pueden no funcionar correctamente sin configuración adicional.

---

## 🤝 Contribución

Este es un proyecto privado de desarrollo. Para contribuir:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

---

## 📝 Licencia

Este proyecto es propiedad de **Sandos Store**. Todos los derechos reservados.

---

## 📞 Contacto

**Sandos Store**
- 🌐 Website: [www.sandos.cl](https://www.sandos.cl)
- 📧 Email: ventas@sandos.cl
- 📱 Teléfono: +56 9 33905804
- 📍 Dirección: Avenida Las Condes 7700, Oficina 305A, Las Condes, Santiago, Chile

---

## 🙏 Agradecimientos

- Bootstrap Team por el framework CSS
- Todos los desarrolladores de las librerías open source utilizadas
- Comunidad de desarrolladores web

---

<div align="center">
  <p>Hecho con ❤️ para Sandos Store</p>
  <p>© 2025 Sandos.cl - Todos los derechos reservados</p>
</div>

