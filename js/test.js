(function () {
    const ns = window;
  
    const getInitialCarroCount = () => {
      try {
        const objetoJSON = document.getElementById('ObjectoJSON');
        if (objetoJSON && objetoJSON.value) {
          const data = JSON.parse(objetoJSON.value);
          if (data && data.CARRO) {
            if (typeof data.CARRO.count === 'number') {
              return data.CARRO.count;
            }
            if (Array.isArray(data.CARRO.productos)) {
              return data.CARRO.productos.reduce((acc, item) => {
                const qty = parseInt(item.cantidad, 10);
                return acc + (isNaN(qty) ? 0 : qty);
              }, 0);
            }
          }
        }
      } catch (e) {
        // Ignorar errores de parseo
      }
      return 0;
    };
  
    const updateTextContent = (selector, condition) => {
      const elements = document.querySelectorAll(selector);
      elements.forEach(el => {
        if (!condition || condition(el)) {
          el.textContent = String(carroCount);
        }
      });
    };
  
    const updateBadges = () => {
      updateTextContent('#carro-badge');
      updateTextContent('a[onclick*="openCart"] .badge:not(#carro-badge)');
      updateTextContent('span[data-component-bind="CARRO.count"]');
    };
  
    const setCarroCount = (value) => {
      const parsed = parseInt(value, 10);
      const nextCount = isNaN(parsed) ? 0 : Math.max(0, parsed);
      if (nextCount !== carroCount) {
        carroCount = nextCount;
        updateBadges();
      }
    };
  
    const extractCountFromData = (data) => {
      if (!data) return null;
      if (typeof data.count === 'number') return data.count;
      if (typeof data.total_items === 'number') return data.total_items;
      if (Array.isArray(data.productos)) {
        return data.productos.reduce((sum, item) => {
          const qty = parseInt(item.cantidad, 10);
          return sum + (isNaN(qty) ? 0 : qty);
        }, 0);
      }
      const direct = parseInt(data, 10);
      return isNaN(direct) ? null : direct;
    };
  
    const syncCountFromResponse = (resp) => {
      if (!resp) return;
      const directCount = extractCountFromData(resp);
      if (directCount !== null) {
        setCarroCount(directCount);
        return;
      }
      if (resp && resp.data) {
        const dataCount = extractCountFromData(resp.data.resultado || resp.data);
        if (dataCount !== null) {
          setCarroCount(dataCount);
        }
      }
    };
  
    let carroCount = getInitialCarroCount();
    let carroPatched = false;
  
    const getGlobalCarro = () => {
      if (typeof ns.WebCarro !== 'undefined') return ns.WebCarro;
      if (typeof WebCarro !== 'undefined') return WebCarro;
      return undefined;
    };
  
    const getGlobalCarroLocal = () => {
      if (typeof ns.WebCarroLocal !== 'undefined') return ns.WebCarroLocal;
      if (typeof WebCarroLocal !== 'undefined') return WebCarroLocal;
      return undefined;
    };
  
    const tryPatchWebCarro = () => {
      if (carroPatched) {
        return true;
      }
      const webCarro = getGlobalCarro();
      if (!webCarro) {
        return false;
      }
      const originalDibuja = typeof webCarro.dibuja === 'function' ? webCarro.dibuja : null;
  
      webCarro.dibuja = function patchedDibuja(resp) {
        const result = originalDibuja ? originalDibuja.apply(this, arguments) : undefined;
        syncCountFromResponse(resp);
        return result;
      };
      webCarro.dibuja.__sandosPatched = true;
      carroPatched = true;
  
      const localCarro = getGlobalCarroLocal();
      if (localCarro && localCarro.data) {
        syncCountFromResponse({ data: { resultado: localCarro.data } });
      }
      return true;
    };
  
    const initialize = () => {
      updateBadges();
      if (!tryPatchWebCarro()) {
        let attempts = 0;
        const timer = setInterval(() => {
          attempts += 1;
          if (tryPatchWebCarro() || attempts > 20) {
            clearInterval(timer);
          }
        }, 150);
      }
    };
  
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initialize);
    } else {
      initialize();
    }
  })();
    
    
    function truncateLastBreadcrumbMobile() {
    const breadcrumb = document.querySelector('.breadcrumb-contain ul');
    if (!breadcrumb) return;
    
    const lastLi = breadcrumb.querySelector('li:last-child');
    if (!lastLi) return;
    
    const lastLink = lastLi.querySelector('a');
    if (!lastLink) return;
    
    // Verificar si estamos en móvil (pantalla menor a 768px)
    if (window.innerWidth <= 768) {
      const originalText = lastLink.textContent || lastLink.innerText;
      
      if (originalText.length > 15) {
        const truncatedText = '...' + originalText.slice(-15);
        lastLink.textContent = truncatedText;
        lastLink.setAttribute('title', originalText);
      }
    }
    }
    
    // Ejecutar al cargar y al redimensionar
    document.addEventListener('DOMContentLoaded', truncateLastBreadcrumbMobile);
    window.addEventListener('resize', truncateLastBreadcrumbMobile);
      
      
      
      // Typing Animation Function
      function startTypingAnimation(element) {
          const originalText = element.textContent;
          const textWithoutQuotes = originalText.replace(/"/g, ''); // Remove quotes for typing
          element.innerHTML = '<i class="fas fa-quote-left quote-icon-left"></i><i class="fas fa-quote-right quote-icon-right"></i>';
          
          let i = 0;
          const typingSpeed = 50; // milliseconds per character
          
          // Add typing cursor class
          element.classList.add('typing-cursor');
          
          function typeChar() {
              if (i < textWithoutQuotes.length) {
                  // Insert character before the right quote
                  const currentText = element.innerHTML;
                  const rightQuoteIndex = currentText.lastIndexOf('<i class="fas fa-quote-right');
                  const beforeQuote = currentText.substring(0, rightQuoteIndex);
                  const afterQuote = currentText.substring(rightQuoteIndex);
                  
                  element.innerHTML = beforeQuote + textWithoutQuotes.charAt(i) + afterQuote;
                  i++;
                  setTimeout(typeChar, typingSpeed);
              } else {
                  // Remove typing cursor when done
                  setTimeout(() => {
                      element.classList.remove('typing-cursor');
                  }, 500);
              }
          }
          
          // Start typing after a short delay
          setTimeout(typeChar, 300);
      }
    
      // Counter Animation Function
      function animateCounter(element) {
          const text = element.textContent;
          const hasPlus = text.includes('+');
          const hasPercent = text.includes('%');
          const hasSlash = text.includes('/');
          
          let targetNumber;
          if (hasSlash) {
              // For 24/7 format, just animate the first number
              targetNumber = parseInt(text.split('/')[0]);
          } else {
              targetNumber = parseInt(text.replace(/[^\d]/g, ''));
          }
          
          if (isNaN(targetNumber)) return;
          
          const duration = 2000; // 2 seconds
          const startTime = Date.now();
          
          function updateCounter() {
              const elapsed = Date.now() - startTime;
              const progress = Math.min(elapsed / duration, 1);
              
              // Use easing function for smooth animation
              const easeProgress = 1 - Math.pow(1 - progress, 3);
              const currentNumber = Math.floor(easeProgress * targetNumber);
              
              let displayText;
              if (hasSlash) {
                  displayText = currentNumber + '/7';
              } else if (hasPercent) {
                  displayText = currentNumber + '%';
              } else if (hasPlus) {
                  displayText = currentNumber + '+';
              } else {
                  displayText = currentNumber.toString();
              }
              
              element.textContent = displayText;
              
              if (progress < 1) {
                  requestAnimationFrame(updateCounter);
              } else {
                  element.textContent = text; // Ensure final value is exact
              }
          }
          
          updateCounter();
      }
    
      // Contact Section Animations
      document.addEventListener('DOMContentLoaded', function() {
          // Intersection Observer for Contact animations
          const contactObserver = new IntersectionObserver((entries) => {
              entries.forEach(entry => {
                  if (entry.isIntersecting) {
                      const element = entry.target;
                      const delay = element.dataset.delay || '0s';
                      
                      setTimeout(() => {
                          element.style.opacity = '1';
                          element.style.transform = 'translateY(0)';
                      }, parseFloat(delay) * 1000);
                      
                      contactObserver.unobserve(element);
                  }
              });
          }, {
              threshold: 0.1,
              rootMargin: '0px 0px -50px 0px'
          });
    
          // Observe all contact animation elements
          document.querySelectorAll('[data-animation="contactSlideUp"]').forEach(element => {
              contactObserver.observe(element);
          });
    
          // Statistics Animation Observer
          const statObserver = new IntersectionObserver((entries) => {
              entries.forEach(entry => {
                  if (entry.isIntersecting) {
                      const element = entry.target;
                      const delay = element.dataset.delay || '0s';
                      
                      setTimeout(() => {
                          element.classList.add('animate');
                          element.style.opacity = '1';
                          element.style.transform = 'translateY(0)';
                          
                          // Animate progress bar
                          const progressBar = element.querySelector('.stat-progress-fill');
                          if (progressBar) {
                              setTimeout(() => {
                                  progressBar.style.width = '100%';
                              }, 300);
                          }
                          
                          // Animate counter
                          const numberElement = element.querySelector('.stat-number');
                          if (numberElement) {
                              animateCounter(numberElement);
                          }
                      }, parseFloat(delay) * 1000);
                      
                      statObserver.unobserve(element);
                  }
              });
          }, {
              threshold: 0.1,
              rootMargin: '0px 0px -50px 0px'
          });
    
          // Observe all stat animation elements
          document.querySelectorAll('[data-animation="statSlideUp"]').forEach(element => {
              statObserver.observe(element);
          });
    
          // Hero Animation Observer
          const heroObserver = new IntersectionObserver((entries) => {
              entries.forEach(entry => {
                  if (entry.isIntersecting) {
                      const element = entry.target;
                      const delay = element.dataset.delay || '0s';
                      
                      setTimeout(() => {
                          element.classList.add('animate');
                          
                                                   // Specific animations for different hero elements
                           if (element.dataset.animation === 'heroFadeIn') {
                               element.style.opacity = '1';
                               element.style.transform = 'translateY(0)';
                           } else if (element.dataset.animation === 'logoFloat') {
                               element.style.opacity = '1';
                               element.style.transform = 'translateY(0)';
                           } else if (element.dataset.animation === 'textSlideUp') {
                               element.style.opacity = '1';
                               element.style.transform = 'translateY(0)';
                               
                               // Start typing animation for subtitle
                               setTimeout(() => {
                                   const subtitle = element.querySelector('.hero-subtitle-enhanced');
                                   if (subtitle) {
                                       startTypingAnimation(subtitle);
                                   }
                               }, 1000);
                           } else if (element.dataset.animation === 'badgeSlide') {
                               element.style.opacity = '1';
                               element.style.transform = 'translateY(0)';
                           }
                      }, parseFloat(delay) * 1000);
                      
                      heroObserver.unobserve(element);
                  }
              });
          }, {
              threshold: 0.1,
              rootMargin: '0px 0px -50px 0px'
          });
    
                   // Observe all hero animation elements
           document.querySelectorAll('[data-animation^="hero"], [data-animation^="logo"], [data-animation^="text"], [data-animation^="badge"]').forEach(element => {
               heroObserver.observe(element);
           });
    
           // Parallax effect for hero
           window.addEventListener('scroll', function() {
               const scrolled = window.pageYOffset;
               const hero = document.querySelector('.hero-container');
               const heroPattern = document.querySelector('.hero-pattern');
               
               if (hero && heroPattern) {
                   const speed = scrolled * 0.3;
                   heroPattern.style.transform = `translate(${speed}px, ${speed}px)`;
               }
           });
    
           // Scroll indicator functionality
           const scrollIndicator = document.querySelector('.hero-scroll-indicator');
           if (scrollIndicator) {
               scrollIndicator.addEventListener('click', function() {
                   const statsSection = document.querySelector('.stat-card');
                   if (statsSection) {
                       statsSection.scrollIntoView({ 
                           behavior: 'smooth',
                           block: 'start'
                       });
                   }
               });
           }
    
           // Logo hover effects
           const logo = document.querySelector('.hero-logo-enhanced');
           if (logo) {
               logo.addEventListener('mouseenter', function() {
                   const particles = document.querySelectorAll('.particle');
                   particles.forEach((particle, index) => {
                       setTimeout(() => {
                           particle.style.opacity = '1';
                           particle.style.transform = 'translateY(-20px) scale(1)';
                       }, index * 100);
                   });
               });
    
               logo.addEventListener('mouseleave', function() {
                   const particles = document.querySelectorAll('.particle');
                   particles.forEach(particle => {
                       particle.style.opacity = '0';
                       particle.style.transform = 'translateY(0px) scale(0.5)';
                   });
               });
           }
    
          // Enhanced stat card hover effects
          const statCards = document.querySelectorAll('.stat-card');
          statCards.forEach(card => {
              card.addEventListener('mouseenter', function() {
                  const icon = this.querySelector('.stat-icon-wrapper');
                  const number = this.querySelector('.stat-number');
                  const progress = this.querySelector('.stat-progress-fill');
                  
                  // Icon animation
                  if (icon) {
                      icon.style.transform = 'scale(1.1) rotate(5deg)';
                  }
                  
                  // Number pulse effect
                  if (number) {
                      number.style.transform = 'scale(1.05)';
                  }
                  
                  // Progress bar animation
                  if (progress) {
                      progress.style.width = '100%';
                  }
              });
              
              card.addEventListener('mouseleave', function() {
                  const icon = this.querySelector('.stat-icon-wrapper');
                  const number = this.querySelector('.stat-number');
                  const progress = this.querySelector('.stat-progress-fill');
                  
                  // Reset icon
                  if (icon) {
                      icon.style.transform = 'scale(1) rotate(0deg)';
                  }
                  
                  // Reset number
                  if (number) {
                      number.style.transform = 'scale(1)';
                  }
                  
                  // Reset progress bar
                  if (progress) {
                      progress.style.width = '0%';
                  }
              });
          });
    
          // Additional hover effects for contact cards
          const contactCards = document.querySelectorAll('.contact-card');
          contactCards.forEach(card => {
              card.addEventListener('mouseenter', function() {
                  this.style.transform = 'translateY(-5px) scale(1.02)';
              });
              
              card.addEventListener('mouseleave', function() {
                  this.style.transform = 'translateY(0) scale(1)';
              });
          });
    
          // Smooth scrolling for contact buttons
          const contactButtons = document.querySelectorAll('.btn-catalog, .btn-support');
          contactButtons.forEach(button => {
              button.addEventListener('click', function(e) {
                  e.preventDefault();
                  // Add click animation
                  this.style.transform = 'scale(0.95)';
                  setTimeout(() => {
                      this.style.transform = 'scale(1)';
                  }, 150);
              });
          });
      });
    
      // =========================================
    // Inyección del banner en msi tarjetas de video
    // =========================================
    document.addEventListener('DOMContentLoaded', function() {
    try {
      var currentPath = window.location.pathname || '';
      var currentUrl = window.location.href || '';
      if (currentPath.includes ('/componentes-tarjeta-de-video') || currentPath.includes('tarjetas_de_video.html')) {
        // Evitar duplicados
        if (!document.getElementById('ofertas-especial-banner')) {
          var container = document.querySelector('.collection-wrapper .custom-container');
          if (container) {
            // Construir bloque optimizado para 1620x150px
            var row = document.createElement('div');
            row.className = 'row bg-transparent';
            row.id = 'ofertas-especial-banner';
    
            var col = document.createElement('div');
            col.className = 'col-12 mb-2';
    
            var picture = document.createElement('picture');
    
            var source = document.createElement('source');
            source.media = '(max-width: 575.98px)';
            source.srcset = 'https://sandos.cl/cyber/msi-gpu-mobile.png';
            
            var img = document.createElement('img');
            img.src = 'https://sandos.cl/cyber/msi-gpu-desktop.png';
            img.alt = 'Banner';
            img.loading = 'lazy';
            img.className = 'img-fluid w-100 rounded-3 d-block';
            img.style.cursor = 'pointer';
    
            // Agregar funcionalidad de click
            picture.addEventListener('click', function() {
              window.location.href = 'https://sandos.cl/componentes-tarjeta-de-video?filtro_marca=[%22MSI%22]&filtro_categoria=[%2214%22,%2215%22]&filtro_tab_serie=[%22RTX%205000%22]';
            });
    
            picture.appendChild(source);
            picture.appendChild(img);
            col.appendChild(picture);
            row.appendChild(col);
    
            // Insertar al inicio de la custom-container
            container.insertBefore(row, container.firstChild);
          }
        }
      }
    } catch (e) {
      // Error al inyectar banner
    }
    });
    
      
      // =========================================
    // Inyección del banner en msi perifericos
    // =========================================
    document.addEventListener('DOMContentLoaded', function() {
    try {
       var currentPath = window.location.pathname || '';
       var currentUrl = window.location.href || '';
       if (currentPath.includes('/computadores-y-tablets-perifericos') || currentUrl.includes('texto=msi') || currentUrl.includes('filtro_categoria=[%22161%22,%2276%22,%2278%22]')) {
        // Evitar duplicados
        if (!document.getElementById('ofertas-especial-banner')) {
          var container = document.querySelector('.collection-wrapper .custom-container');
          if (container) {
            // Construir bloque optimizado para 1620x150px
            var row = document.createElement('div');
            row.className = 'row bg-transparent';
            row.id = 'ofertas-especial-banner';
    
            var col = document.createElement('div');
            col.className = 'col-12 mb-2';
    
            var picture = document.createElement('picture');
    
            var source = document.createElement('source');
            source.media = '(max-width: 575.98px)';
            source.srcset = 'https://sandos.cl/cyber/msi-gear-mobile.png';
            
            var img = document.createElement('img');
            img.src = 'https://sandos.cl/cyber/msi-gear.png';
            img.alt = 'Banner';
            img.loading = 'lazy';
            img.className = 'img-fluid w-100 rounded-3 d-block';
            img.style.cursor = 'pointer';
    
            // Agregar funcionalidad de click
            picture.addEventListener('click', function() {
              window.location.href = 'https://sandos.cl/computadores-y-tablets-perifericos?filtro_marca=[%22MSI%22]&filtro_diferida=[%222%22]';
            });
    
            picture.appendChild(source);
            picture.appendChild(img);
            col.appendChild(picture);
            row.appendChild(col);
    
            // Insertar al inicio de la custom-container
            container.insertBefore(row, container.firstChild);
          }
        }
      }
    } catch (e) {
      // Error al inyectar banner
    }
    });
    
    
    // =========================================
    // Inyección del banner en ofertas especiales
    // =========================================
    document.addEventListener('DOMContentLoaded', function() {
      try {
        var currentPath = window.location.pathname || '';
        if (currentPath === '/ofertas_especial') {
          // Evitar duplicados
          if (!document.getElementById('ofertas-especial-banner')) {
            var container = document.querySelector('.collection-wrapper .custom-container');
            if (container) {
              // Construir bloque: <div class="row mb-2 bg-transparent"><div class="col-12"><picture>...</picture></div></div>
              var row = document.createElement('div');
              row.className = 'row mb-2 bg-transparent';
              row.id = 'ofertas-especial-banner';
      
              var col = document.createElement('div');
              col.className = 'col-12';
      
              var picture = document.createElement('picture');
              var source = document.createElement('source');
              source.media = '(max-width: 575.98px)';
              source.srcset = 'https://sandos.cl/cyber/cyber-mobile.png';
               var img = document.createElement('img');
               img.src = 'https://sandos.cl/cyber/banner-ofertas.png';
               img.alt = 'Banner';
               img.loading = 'lazy';
               img.className = 'img-fluid w-100 rounded-3 d-block mb-2';
      
               picture.appendChild(source);
               picture.appendChild(img);
               col.appendChild(picture);
               row.appendChild(col);
      
              // Insertar al inicio de la custom-container
              container.insertBefore(row, container.firstChild);
            }
          }
        }
      } catch (e) {
        // Error al inyectar banner
      }
      });
    
    // Función para desplegar solo "Marcas" y cerrar los demás filtros
    function initFiltersState() {
    try {
      // Esperar un poco para que el DOM esté completamente cargado
      setTimeout(function() {
        var filterBlocks = document.querySelectorAll('.collection-collapse-block');
        
        if (filterBlocks.length > 0) {
          filterBlocks.forEach(function(block, index) {
            var title = block.querySelector('.collapse-block-title');
            var content = block.querySelector('.collection-collapse-block-content');
            
            if (title && content) {
              if (index === 0) {
                // Primer filtro (Marcas) - mantener abierto
                block.classList.add('open');
                content.style.display = 'block';
              } else {
                // Demás filtros - cerrar
                block.classList.remove('open');
                content.style.display = 'none';
              }
              
              // Agregar funcionalidad de click a cada título
              title.addEventListener('click', function() {
                toggleFilter(block, content);
              });
            }
          });
        }
      }, 100);
    } catch (e) {
      // Error al inicializar filtros
    }
    }
    
    // Función para alternar el estado de un filtro
    function toggleFilter(block, content) {
    try {
      if (block.classList.contains('open')) {
        // Cerrar el filtro
        block.classList.remove('open');
        content.style.display = 'none';
      } else {
        // Abrir el filtro
        block.classList.add('open');
        content.style.display = 'block';
      }
    } catch (e) {
      // Error al alternar filtro
    }
    }
    
    // Ejecutar la función cuando el DOM esté listo
    document.addEventListener('DOMContentLoaded', initFiltersState);
    
    // Datos del menú de categorías
    const menuCategoriesData = {
    "categories": [
      {
        "name": "Powered by ASUS",
        "key": "powered-by-asus",
        "href": "https://www.sandos.cl/buscar?texto=asus&filtro_categoria=[%2229%22,%2212%22,%2210%22,%2215%22]&filtro_diferida=[%222%22]"
      },
      {
        "name": "Almacenamiento",
        "key": "almacenamiento",
        "subcategories": [
          {
            "name": "Almacenamiento Interno",
            "href": "https://sandos.cl/almacenamiento-almacenamiento-interno",
            "items": [
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-interno-disco-ssd-sata-25",
                "description": "Disco SSD Sata 2.5"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-interno-disco-ssd-m2",
                "description": "Disco SSD M.2"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-interno-disco-duro-hdd",
                "description": "Disco Duro HDD"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-interno-accesorios-de-a-interno",
                "description": "Accesorios de A. Interno"
              }
            ]
          },
          {
            "name": "Almacenamiento Externo",
            "href": "https://sandos.cl/almacenamiento-almacenamiento-externo",
            "items": [
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-externo-disco-ssd-externo",
                "description": "Disco SSD Externo"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-externo-disco-externo",
                "description": "Disco Externo"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-externo-accesorios-de-a-externo",
                "description": "Accesorios de A. Externo"
              }
            ]
          },
          {
            "name": "Almacenamiento Masivo",
            "href": "https://sandos.cl/almacenamiento-almacenamiento-masivo",
            "items": [
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-masivo-nas-y-sistemas-almacenamiento",
                "description": "NAS y Sistemas Almacenamiento"
              },
              {
                "href": "https://sandos.cl/almacenamiento-almacenamiento-masivo-accesorios-de-a-masivo",
                "description": "Accesorios de A. Masivo"
              }
            ]
          }
        ]
      },
      {
        "name": "Componentes",
        "key": "componentes",
        "subcategories": [
          {
            "name": "Procesador",
            "href": "https://sandos.cl/componentes-procesador",
            "items": [
              {
                "href": "https://sandos.cl/componentes-procesador-procesador-intel",
                "description": "Procesador Intel"
              },
              {
                "href": "https://sandos.cl/componentes-procesador-procesador-amd",
                "description": "Procesador AMD"
              }
            ]
          },
          {
            "name": "Placa Madre",
            "href": "https://sandos.cl/componentes-placa-madre",
            "items": [
              {
                "href": "https://sandos.cl/componentes-placa-madre-placa-madre-intel",
                "description": "Placa Madre Intel"
              },
              {
                "href": "https://sandos.cl/componentes-placa-madre-placa-madre-amd",
                "description": "Placa Madre AMD"
              }
            ]
          },
          {
            "name": "Tarjeta de Video",
            "href": "https://sandos.cl/componentes-tarjeta-de-video",
            "items": [
              {
                "href": "https://sandos.cl/componentes-tarjeta-de-video-tarjeta-de-video-nvidia",
                "description": "Tarjeta de Video Nvidia"
              },
              {
                "href": "https://sandos.cl/componentes-tarjeta-de-video-tarjeta-de-video-amd",
                "description": "Tarjeta de Video AMD"
              },
              {
                "href": "https://sandos.cl/componentes-tarjeta-de-video-tarjeta-de-video-profesional",
                "description": "Tarjeta de Video Profesional"
              }
            ]
          },
          {
            "name": "Refrigeración y Ventilación",
            "href": "https://sandos.cl/componentes-refrigeracion-y-ventilacion",
            "items": [
              {
                "href": "https://sandos.cl/componentes-refrigeracion-y-ventilacion-refrigeracion-liquida",
                "description": "Refrigeración Líquida"
              },
              {
                "href": "https://sandos.cl/componentes-refrigeracion-y-ventilacion-refrigeracion-aire",
                "description": "Refrigeración Aire"
              },
              {
                "href": "https://sandos.cl/componentes-refrigeracion-y-ventilacion-pasta-termica",
                "description": "Pasta Térmica"
              }
            ]
          },
          {
            "name": "Fuente de Poder",
            "href": "https://sandos.cl/componentes-fuente-de-poder",
            "items": [
              {
                "href": "https://sandos.cl/componentes-fuente-de-poder-fuentes-estandar",
                "description": "Fuentes estandar"
              },
              {
                "href": "https://sandos.cl/componentes-fuente-de-poder-fuentes-certificadas",
                "description": "Fuentes Certificadas"
              }
            ]
          },
          {
            "name": "Gabinetes",
            "href": "https://sandos.cl/componentes-gabinetes",
            "items": [
              {
                "href": "https://sandos.cl/componentes-gabinetes-gabinetes-basicos",
                "description": "Gabinetes Básicos"
              },
              {
                "href": "https://sandos.cl/componentes-gabinetes-gabinetes-rackeable",
                "description": "Gabinetes Rackeable"
              },
              {
                "href": "https://sandos.cl/componentes-gabinetes-gabinete-gamer",
                "description": "Gabinete Gamer"
              },
              {
                "href": "https://sandos.cl/componentes-gabinetes-gabinete-slim",
                "description": "Gabinete SLIM"
              },
              {
                "href": "https://sandos.cl/componentes-gabinetes-ventilacion-gabinete",
                "description": "Ventilación Gabinete"
              }
            ]
          }
        ]
      },
      {
        "name": "Computadores y Tablets",
        "key": "computadores",
        "subcategories": [
          {
            "name": "PC Armado",
            "href": "https://sandos.cl/computadores-y-tablets-pc-armado",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-pc-armado-pc-gamer",
                "description": "PC Gamer"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-pc-armado-pc-hogar-y-corporativo",
                "description": "PC Hogar y Corporativo"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-pc-armado-pc-workstation",
                "description": "PC Workstation"
              }
            ]
          },
          {
            "name": "Escritorio",
            "href": "https://sandos.cl/computadores-y-tablets-escritorio",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-escritorio-all-in-one",
                "description": "All in One"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-escritorio-desktop",
                "description": "Desktop"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-escritorio-nuc-mini-pc",
                "description": "Nuc / Mini Pc"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-escritorio-workstation",
                "description": "Workstation"
              }
            ]
          },
          {
            "name": "Notebook",
            "href": "https://sandos.cl/computadores-y-tablets-notebook",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-notebook-notebooks-tradicionales",
                "description": "Notebooks Tradicionales"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-notebook-notebooks-profesionales",
                "description": "Notebooks Profesionales"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-notebook-notebooks-gamer",
                "description": "Notebooks Gamer"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-notebook-mochilasbolsosfundas",
                "description": "Mochilas/Bolsos/Fundas"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-notebook-accesorios-notebooks",
                "description": "Accesorios Notebooks"
              }
            ]
          },
          {
            "name": "Tablets",
            "href": "https://sandos.cl/computadores-y-tablets-tablets",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-tablets-tablet",
                "description": "Tablet"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-tablets-accesorios-tablet",
                "description": "Accesorios Tablet"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-tablets-tableta-digitalizadora",
                "description": "Tableta Digitalizadora"
              }
            ]
          },
          {
            "name": "APPLE",
            "href": "https://sandos.cl/computadores-y-tablets-apple",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-apple-macbook",
                "description": "Macbook"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-apple-ipad",
                "description": "Ipad"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-apple-imac",
                "description": "iMac"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-apple-accesorios-apple",
                "description": "Accesorios Apple"
              }
            ]
          },
          {
            "name": "Periféricos",
            "href": "https://sandos.cl/computadores-y-tablets-perifericos",
            "items": [
              {
                "href": "https://sandos.cl/computadores-y-tablets-perifericos-mouse",
                "description": "Mouse"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-perifericos-teclados",
                "description": "Teclados"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-perifericos-kit-teclado-mouse",
                "description": "Kit Teclado + Mouse"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-perifericos-mouse-pad",
                "description": "Mouse PAD"
              },
              {
                "href": "https://sandos.cl/computadores-y-tablets-perifericos-adaptadores-y-hub-usb",
                "description": "Adaptadores y Hub USB"
              }
            ]
          }
        ]
      },
      {
        "name": "Conectividad y Redes",
        "key": "conectividad",
        "subcategories": [
          {
            "name": "Conectividad",
            "href": "https://sandos.cl/conectividad-y-redes-conectividad",
            "items": [
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-tarjetas-de-red-y-expansion",
                "description": "Tarjetas de Red y Expansión"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-routers",
                "description": "Routers"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-puntos-de-acceso",
                "description": "Puntos de Acceso"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-antenas",
                "description": "Antenas"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-firewall",
                "description": "Firewall"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-switch",
                "description": "Switch"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-modulos-de-expansion",
                "description": "Módulos de expansión"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-adaptadores-de-red",
                "description": "Adaptadores de Red"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-conectividad-lector-dvdblue-ray",
                "description": "Lector DVD/Blue Ray"
              }
            ]
          },
          {
            "name": "Cables y Accesorios",
            "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios",
            "items": [
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-cable-de-red",
                "description": "Cable de Red"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-adaptadores",
                "description": "Adaptadores"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-soportes-de-pared-y-placas",
                "description": "Soportes de Pared y Placas"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-cables-usb",
                "description": "Cables USB"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-cables-de-poder",
                "description": "Cables de Poder"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-cables-display-port-dvi-hdmi-y-vga",
                "description": "Cables Display Port, Dvi, Hdmi y Vga"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-cables-y-accesorios-accesorios-de-red",
                "description": "Accesorios de Red"
              }
            ]
          },
          {
            "name": "Servidores",
            "href": "https://sandos.cl/conectividad-y-redes-servidores",
            "items": [
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-servidor",
                "description": "Servidor"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-memorias-de-servidor",
                "description": "Memorias de Servidor"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-software-de-servidor",
                "description": "Software de Servidor"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-disco-de-servidor",
                "description": "Disco de Servidor"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-rackmount",
                "description": "Rackmount"
              },
              {
                "href": "https://sandos.cl/conectividad-y-redes-servidores-accesorios-de-servidor",
                "description": "Accesorios de Servidor"
              }
            ]
          }
        ]
      },
      {
        "name": "Monitores y Pantallas",
        "key": "monitores",
        "subcategories": [
          {
            "name": "Monitores",
            "href": "https://sandos.cl/monitores-y-pantallas-monitores",
            "items": [
              {
                "href": "https://sandos.cl/monitores-y-pantallas-monitores-monitores-tradicionales",
                "description": "Monitores Tradicionales"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-monitores-monitores-gamer",
                "description": "Monitores Gamer"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-monitores-monitores-portatiles",
                "description": "Monitores Portátiles"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-monitores-accesorios-de-monitores",
                "description": "Accesorios de Monitores"
              }
            ]
          },
          {
            "name": "Pantallas/Smart TV",
            "href": "https://sandos.cl/monitores-y-pantallas-pantallassmart-tv",
            "items": [
              {
                "href": "https://sandos.cl/monitores-y-pantallas-pantallassmart-tv-pantallas-interactivas",
                "description": "Pantallas Interactivas"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-pantallassmart-tv-pantallas-profesionales",
                "description": "Pantallas Profesionales"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-pantallassmart-tv-smart-tv",
                "description": "Smart TV"
              },
              {
                "href": "https://sandos.cl/monitores-y-pantallas-pantallassmart-tv-accesorios-de-pantallas",
                "description": "Accesorios de Pantallas"
              }
            ]
          }
        ]
      },
      {
        "name": "Memorias",
        "key": "memorias",
        "subcategories": [
          {
            "name": "Memorias RAM",
            "href": "https://sandos.cl/memorias-memorias-ram",
            "items": [
              {
                "href": "https://sandos.cl/memorias-memorias-ram-memorias-ram-pc",
                "description": "Memorias RAM PC"
              },
              {
                "href": "https://sandos.cl/memorias-memorias-ram-memorias-ram-notebooks",
                "description": "Memorias RAM Notebooks"
              }
            ]
          },
          {
            "name": "Memorias Externas",
            "href": "https://sandos.cl/memorias-memorias-externas",
            "items": [
              {
                "href": "https://sandos.cl/memorias-memorias-externas-memoria-flash",
                "description": "Memoria Flash"
              },
              {
                "href": "https://sandos.cl/memorias-memorias-externas-pendrives",
                "description": "Pendrives"
              }
            ]
          }
        ]
      },
      {
        "name": "Audio y Video",
        "key": "audio",
        "subcategories": [
          {
            "name": "Audífonos",
            "href": "https://sandos.cl/audio-y-video-audifonos",
            "items": [
              {
                "href": "https://sandos.cl/audio-y-video-audifonos-audifonosmicrofonos",
                "description": "Audífonos/Micrófonos"
              },
              {
                "href": "https://sandos.cl/audio-y-video-audifonos-audifonos-gamer",
                "description": "Audífonos Gamer"
              }
            ]
          },
          {
            "name": "Video Conferencia",
            "href": "https://sandos.cl/audio-y-video-video-conferencia",
            "items": [
              {
                "href": "https://sandos.cl/audio-y-video-video-conferencia-camaraswebcamkit",
                "description": "Cámaras/Webcam/Kit"
              },
              {
                "href": "https://sandos.cl/audio-y-video-video-conferencia-proyectores-y-accesorios",
                "description": "Proyectores y Accesorios"
              }
            ]
          },
          {
            "name": "Parlantes",
            "href": "https://sandos.cl/audio-y-video-parlantes",
            "items": [
              {
                "href": "https://sandos.cl/audio-y-video-parlantes-parlantes-para-pc",
                "description": "Parlantes para PC"
              },
              {
                "href": "https://sandos.cl/audio-y-video-parlantes-barras-de-sonido",
                "description": "Barras de Sonido"
              }
            ]
          }
        ]
      },
      {
        "name": "Hogar y Oficina",
        "key": "hogar",
        "subcategories": [
          {
            "name": "Equipamiento Oficina",
            "href": "https://sandos.cl/hogar-y-oficina-equipamiento-oficina",
            "items": [
              {
                "href": "https://sandos.cl/hogar-y-oficina-equipamiento-oficina-telones",
                "description": "Telones"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-equipamiento-oficina-sillas-de-escritorio",
                "description": "Sillas de escritorio"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-equipamiento-oficina-escritorios",
                "description": "Escritorios"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-equipamiento-oficina-accesorios",
                "description": "Accesorios"
              }
            ]
          },
          {
            "name": "Escáner y Plotter",
            "href": "https://sandos.cl/hogar-y-oficina-escaner-y-plotter",
            "items": [
              {
                "href": "https://sandos.cl/hogar-y-oficina-escaner-y-plotter-escaner",
                "description": "Escáner"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-escaner-y-plotter-plotter",
                "description": "Plotter"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-escaner-y-plotter-insumos-de-plotter",
                "description": "Insumos de Plotter"
              }
            ]
          },
          {
            "name": "UPS y Energía",
            "href": "https://sandos.cl/hogar-y-oficina-ups-y-energia",
            "items": [
              {
                "href": "https://sandos.cl/hogar-y-oficina-ups-y-energia-ups-y-respaldo-de-energia",
                "description": "Ups y Respaldo de Energía"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-ups-y-energia-baterias-ups",
                "description": "Baterías UPS"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-ups-y-energia-accesorios-ups-y-energia",
                "description": "Accesorios UPS y Energía"
              }
            ]
          },
          {
            "name": "Seguridad",
            "href": "https://sandos.cl/hogar-y-oficina-seguridad",
            "items": [
              {
                "href": "https://sandos.cl/hogar-y-oficina-seguridad-camaras-de-vigilancia",
                "description": "Camaras de Vigilancia"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-seguridad-control-de-acceso",
                "description": "Control de Acceso"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-seguridad-alarmas-incendios",
                "description": "Alarmas Incendios"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-seguridad-accesorios-de-seguridad",
                "description": "Accesorios de Seguridad"
              }
            ]
          },
          {
            "name": "Software",
            "href": "https://sandos.cl/hogar-y-oficina-software",
            "items": [
              {
                "href": "https://sandos.cl/hogar-y-oficina-software-sistema-operativo-y-aplicaciones",
                "description": "Sistema operativo y Aplicaciones"
              },
              {
                "href": "https://sandos.cl/hogar-y-oficina-software-antivirus-y-seguridad-de-datos",
                "description": "Antivirus y Seguridad de Datos"
              }
            ]
          }
        ]
      },
      {
        "name": "Impresoras y Suministros",
        "key": "impresoras",
        "subcategories": [
          {
            "name": "Impresoras",
            "href": "https://sandos.cl/impresoras-y-suministros-impresoras",
            "items": [
              {
                "href": "https://sandos.cl/impresoras-y-suministros-impresoras-impresion-de-tinta",
                "description": "Impresión de Tinta"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-impresoras-impresion-laser",
                "description": "Impresión Láser"
              }
            ]
          },
          {
            "name": "Insumos Impresión",
            "href": "https://sandos.cl/impresoras-y-suministros-insumos-impresion",
            "items": [
              {
                "href": "https://sandos.cl/impresoras-y-suministros-insumos-impresion-insumo-de-tinta",
                "description": "Insumo de Tinta"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-insumos-impresion-insumo-de-toner",
                "description": "Insumo de Toner"
              }
            ]
          },
          {
            "name": "Punto de venta (POS)",
            "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos",
            "items": [
              {
                "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos-pos-impresoras",
                "description": "POS Impresoras"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos-pos-lectores",
                "description": "POS Lectores"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos-pos-monitores",
                "description": "POS Monitores"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos-pos-accesorios",
                "description": "POS Accesorios"
              },
              {
                "href": "https://sandos.cl/impresoras-y-suministros-punto-de-venta-pos-gaveta-de-dinero",
                "description": "Gaveta de Dinero"
              }
            ]
          }
        ]
      },
      {
        "name": "Otras Categorias",
        "key": "otras",
        "subcategories": [
          {
            "name": "Celulares y Accesorios",
            "href": "https://sandos.cl/otras-categorias-celulares-y-accesorios",
            "items": [
              {
                "href": "https://sandos.cl/otras-categorias-celulares-y-accesorios-smartphone",
                "description": "Smartphone"
              },
              {
                "href": "https://sandos.cl/otras-categorias-celulares-y-accesorios-carcasas-y-fundas",
                "description": "Carcasas y Fundas"
              },
              {
                "href": "https://sandos.cl/otras-categorias-celulares-y-accesorios-cargadores-y-baterias",
                "description": "Cargadores y baterías"
              }
            ]
          },
          {
            "name": "Otros Productos",
            "href": "https://sandos.cl/otras-categorias-otros-productos",
            "items": [
              {
                "href": "https://sandos.cl/otras-categorias-otros-productos-en-categorizacion",
                "description": "En Categorización"
              }
            ]
          }
        ]
      },
      {
        "name": "Liquidación",
        "key": "liquidacion",
        "href": "https://sandos.cl/liquidacion"
      },
      {
        "name": "Servicios",
        "key": "servicios",
        "href": "https://sandos.cl/servicios"
      }
    ]
    } 
    // Datos de las categorías del slide
    const slideCategoriesData = {
    "categories": [
      {
        "name": "PC Gamer Armados",
        "image": "https://sandos.cl/slides-categories/pc-gamer.png",
        "href": "https://sandos.cl/computadores-y-tablets-pc-armado",
        "alt": "Mouse Gaming"
      },
      {
        "name": "Tarjetas Gráficas",
        "image": "https://sandos.cl/slides-categories/5090.png",
        "href": "https://sandos.cl/componentes-tarjeta-de-video",
        "alt": "Tarjetas Gráficas"
      },
      {
        "name": "Procesadores",
        "image": "https://sandos.cl/slides-categories/i9.png",
        "href": "https://sandos.cl/componentes-procesador",
        "alt": "Procesadores"
      },
      {
        "name": "Placas Madre",
        "image": "https://sandos.cl/slides-categories/mb.png",
        "href": "https://sandos.cl/componentes-placa-madre",
        "alt": "Monitores Gaming"
      },
      {
        "name": "Memoria RAM",
        "image": "https://sandos.cl/slides-categories/ram.png",
        "href": "https://sandos.cl/memorias-memorias-ram",
        "alt": "Memoria RAM"
      },
      {
        "name": "Almacenamiento",
        "image": "https://sandos.cl/slides-categories/ssd.png",
        "href": "https://sandos.cl/almacenamiento",
        "alt": "Almacenamiento SSD"
      },
      {
        "name": "Monitores",
        "image": "https://sandos.cl/slides-categories/monitor.png",
        "href": "https://sandos.cl/monitores-y-pantallas",
        "alt": "Monitores Gaming"
      },
      {
        "name": "Fuentes de Poder",
        "image": "https://sandos.cl/slides-categories/fuente-poder.png",
        "href": "https://sandos.cl/componentes-fuente-de-poder",
        "alt": "Teclados Gaming"
      },
      {
        "name": "Gabinetes",
        "image": "https://sandos.cl/slides-categories/gabo.png",
        "href": "https://sandos.cl/componentes-gabinetes",
        "alt": "Gabinetes Gaming"
      },
      {
        "name": "Refrigeración líquida",
        "image": "https://sandos.cl/slides-categories/cooler.png",
        "href": "https://sandos.cl/componentes-refrigeracion-y-ventilacion",
        "alt": "Coolers y Ventiladores"
      }
    ]
    };
    
    window.menuCategoriesData = menuCategoriesData;
    window.slideCategoriesData = slideCategoriesData;
    
    $(document).ready(function(){
      // =========================================
      // Inicialización de Carruseles
      // =========================================
      
      /**
       * Carga y renderiza las categorías en el slider
       * Obtiene los datos desde el archivo JSON y los muestra en el carrusel
       */
      const $slider = $('.categories-slider');
      $slider.empty(); // Limpiar el slider antes de agregar nuevos elementos
      
      // Crear slides para cada categoría
      slideCategoriesData.categories.forEach(category => {
          $slider.append(`
              <div class="category-slide">
                  <a href="${category.href}" class="category-link text-decoration-none">
                      <div class="category-card">
                          <img src="${category.image}" alt="${category.alt}" class="category-img">
                          <p class="category-name">${category.name}</p>
                      </div>
                  </a>
              </div>
          `);
      });
    
      // Inicializar el slider después de agregar los elementos
      $slider.slick({
          dots: false,
          infinite: true,
          speed: 300,
          slidesToShow: 5,
          slidesToScroll: 1,
          autoplay: true,
          autoplaySpeed: 2000,
          arrows: false,
          responsive: [
              {
                  breakpoint: 1024,
                  settings: { slidesToShow: 4 }
              },
              {
                  breakpoint: 768,
                  settings: { slidesToShow: 3 }
              },
              {
                  breakpoint: 480,
                  settings: { slidesToShow: 2 }
              }
          ]
      });
    
      /**
       * Inicializa el carrusel de banners con flechas de navegación
       * Muestra un banner a la vez con reproducción automática
       */
      $('.banner-carousel').slick({
          dots: true,
          infinite: true,
          speed: 500,
          slidesToShow: 1,
          slidesToScroll: 1,
          autoplay: true,
          autoplaySpeed: 3500,
          arrows: false,
          prevArrow: '<button type="button" class="slick-prev"><i class="fas fa-chevron-left"></i></button>',
          nextArrow: '<button type="button" class="slick-next"><i class="fas fa-chevron-right"></i></button>',
      });
    
      // =========================================
      // Gestión del Menú de Categorías
      // =========================================
    
    
      // =========================================
      // Carga y Renderizado de Datos de Categorías
      // =========================================
    
      let categorias = menuCategoriesData.categories; // Usar menuCategoriesData en lugar de fetch
      window.categorias = categorias;
      
      // Agregar CSS para el efecto hover del enlace "Ver todo"
      var style = document.createElement('style');
      style.textContent = `
          .ver-todo-enlace:hover {
              color: white !important;
              background-color: #dc3545;
              padding: 5px 10px;
              border-radius: 4px;
          }
      `;
      document.head.appendChild(style);
      
      renderCategorias();
      renderSidebarCategories(); // Renderizar menú lateral
    
      /**
       * Renderiza el menú principal de categorías
       * Crea elementos de lista para cada categoría con enlaces apropiados
       */
      function renderCategorias() {
          var $menu = $('#menuCategoriasList');
          $menu.empty();
          categorias.forEach(function(cat) {
              if (cat.href) {
                  // Categoría con enlace directo
                  $menu.append(`
                      <li>
                          <a href="${cat.href}" class="categoria-nivel-1">
                              ${cat.name}
                          </a>
                      </li>
                  `);
              } else {
                  // Categoría con subcategorías
                  $menu.append(`
                      <li>
                          <a href="#" class="categoria-nivel-1" data-categoria="${cat.key}">
                              ${cat.name} <span class="float-end">&gt;</span>
                          </a>
                      </li>
                  `);
              }
          });
          $menu.append('<li class="spd-divider"></li>');
      }
    
      /**
       * Renderiza las subcategorías para una categoría específica
       * @param {string} catKey - La clave de la categoría para renderizar sus subcategorías
       */
      function renderSubcategorias(catKey) {
          var $menu = $('#menuCategoriasList');
          $menu.empty();
          var categoria = categorias.find(cat => cat.key === catKey);
          
          // Agregar botón de regreso
          $menu.append(`
              <li>
                  <a href="#" class="volver-categorias"><i class="fa fa-chevron-left"></i> Volver</a>
              </li>
          `);
    
          // Agregar subcategorías
          categoria.subcategories.forEach(function(subcat) {
              // En móvil, todas las subcategorías permiten navegación a items
              // (ignoramos el href para permitir la navegación completa)
              $menu.append(`
                  <li>
                      <a href="#" class="subcategoria-nivel-2" data-categoria="${catKey}" data-subcategoria="${subcat.name}">
                          ${subcat.name} <span class="float-end">&gt;</span>
                      </a>
                  </li>
              `);
          });
          $menu.append('<li class="spd-divider"></li>');
      }
    
      /**
       * Renderiza los items para una subcategoría específica
       * @param {string} catKey - La clave de la categoría
       * @param {string} subcatName - El nombre de la subcategoría
       */
      function renderItems(catKey, subcatName) {
          var $menu = $('#menuCategoriasList');
          $menu.empty();
          var categoria = categorias.find(cat => cat.key === catKey);
          var subcategoria = categoria.subcategories.find(subcat => subcat.name === subcatName);
          
          // Agregar botón de regreso
          $menu.append(`
              <li>
                  <a href="#" class="volver-subcategorias" data-categoria="${catKey}">
                      <i class="fa fa-chevron-left"></i> Volver
                  </a>
              </li>
          `);
    
          // Agregar enlace directo a la subcategoría (si tiene href)
          if (subcategoria.href) {
              // Acortar el nombre si es muy largo
              var nombreCorto = subcategoria.name.length > 30 ? 
                  subcategoria.name.substring(0, 27) + '...' : 
                  subcategoria.name;
              
              $menu.append(`
                  <li>
                      <a href="${subcategoria.href}" class="ver-todo-enlace" style="color: red; font-weight: bold; text-decoration: none; font-size: 0.85em; transition: color 0.2s ease;">
                          Ver todo ${nombreCorto}
                      </a>
                  </li>
                  <li style="border-bottom: 1px solid #eee; margin: 5px 0;"></li>
              `);
          }
    
          // Agregar items
          subcategoria.items.forEach(function(item) {
              $menu.append(`
                  <li>
                      <a href="${item.href}" class="item-nivel-3 text-dark fs-6" style="text-decoration:none;">
                          ${item.description}
                      </a>
                  </li>
              `);
          });
          $menu.append('<li class="spd-divider"></li>');
      }
    
      // =========================================
      // Sidebar Menu Functions
      // =========================================
    
      /**
       * Renderiza el menú lateral de categorías estilo PCBOX
       */
      function renderSidebarCategories() {
          var $sidebar = $('#sidebarCategoriesList');
          $sidebar.empty();
          
          categorias.forEach(function(cat) {
              var listItem = $('<li></li>');
              var categoryLink = $('<a></a>')
                  .addClass('sidebar-category-item')
                  .attr('data-categoria', cat.key);
              
              // Agregar icono
              var iconClass = getCategoryIcon(cat.key);
              categoryLink.append(`<span class="category-icon"><i class="${iconClass}"></i></span>`);
              
              // Agregar nombre
              categoryLink.append(`<span class="category-name">${cat.name}</span>`);
              
              // Agregar flecha si tiene subcategorías (indica que se abrirá panel lateral)
              if (cat.subcategories && cat.subcategories.length > 0) {
                  categoryLink.append('<span class="category-arrow"><i class="fas fa-chevron-right"></i></span>');
              }
              
              // Agregar clase especial para enlaces directos
              if (cat.href && (!cat.subcategories || cat.subcategories.length === 0)) {
                  categoryLink.addClass('direct-link');
                  categoryLink.attr('href', cat.href);
              } else {
                  categoryLink.attr('href', '#');
              }
              
              listItem.append(categoryLink);
              $sidebar.append(listItem);
          });
      }
    
      /**
       * Obtiene el icono correspondiente para cada categoría
       */
      function getCategoryIcon(catKey) {
          var icons = {
              'powered-by-asus': 'fas fa-desktop',
              'almacenamiento': 'fas fa-hdd',
              'componentes': 'fas fa-microchip',
              'computadores': 'fas fa-laptop',
              'conectividad': 'fas fa-network-wired',
              'monitores': 'fas fa-tv',
              'memorias': 'fas fa-memory',
              'audio': 'fas fa-volume-up',
              'hogar': 'fas fa-home',
              'impresoras': 'fas fa-print',
              'otras': 'fas fa-th-large',
              'liquidacion': 'fas fa-tags',
              'servicios': 'fas fa-tools'
          };
          return icons[catKey] || 'fas fa-folder';
      }
    
      // =========================================
      // Manejadores de Eventos
      // =========================================
    
      // Manejadores de navegación de categorías
      $(document).on('click', '.categoria-nivel-1', function(e) {
          e.preventDefault();
          var catKey = $(this).data('categoria');
          if (catKey) {
              renderSubcategorias(catKey);
          }
      });
    
      $(document).on('click', '.subcategoria-nivel-2', function(e) {
          e.preventDefault();
          var catKey = $(this).data('categoria');
          var subcatName = $(this).data('subcategoria');
          
          // Verificar si estamos en el menú móvil (offcanvas) o escritorio (megamenu)
          var isInMobileMenu = $(this).closest('#menuCategorias').length > 0;
          
          if (isInMobileMenu) {
              // En móvil, siempre navegar a los items (ignorar href de subcategorías)
              // Esto permite la navegación completa: Categorías → Subcategorías → Items
              if (catKey && subcatName) {
                  renderItems(catKey, subcatName);
              }
          } else {
              // En escritorio, mantener el comportamiento original con href
              // Buscar si la subcategoría tiene un href directo
              var categoria = categorias.find(cat => cat.key === catKey);
              if (categoria && categoria.subcategories) {
                  var subcategoria = categoria.subcategories.find(subcat => subcat.name === subcatName);
                  if (subcategoria && subcategoria.href) {
                      // Redirigir directamente si la subcategoría tiene href
                      window.location.href = subcategoria.href;
                      return;
                  }
              }
              
              // Si no tiene href, mostrar los items como antes
              if (catKey && subcatName) {
                  renderItems(catKey, subcatName);
              }
          }
      });
    
      // Manejadores de navegación de regreso
      $(document).on('click', '.volver-categorias', function(e) {
          e.preventDefault();
          renderCategorias();
      });
    
      $(document).on('click', '.volver-subcategorias', function(e) {
          e.preventDefault();
          var catKey = $(this).data('categoria');
          renderSubcategorias(catKey);
      });
    
      // =========================================
      // Manejadores de Eventos del Sidebar
      // =========================================
    
      // Manejo del botón "Categorías" para abrir sidebar
      $('#categoriesDropdown').on('click', function(e) {
          e.preventDefault();
          openSidebar();
      });
    
      // Manejo del botón cerrar sidebar
      $('#sidebarClose').on('click', function(e) {
          e.preventDefault();
          closeSidebar();
      });
    
      // Manejo del overlay para cerrar sidebar y megamenu
      $('#sidebarOverlay').on('click', function(e) {
          // Si el megamenú está abierto, solo cerrarlo
          if ($('#sidebarMegamenu').hasClass('active')) {
              closeMegamenu();
          } else {
              // Si no, cerrar el sidebar completo
              closeSidebar();
          }
      });
    
      // Manejo de clics en categorías del sidebar - Panel lateral
      $(document).on('click', '.sidebar-category-item', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          var $this = $(this);
          var catKey = $this.data('categoria');
          var href = $this.attr('href');
          
          // Si es un enlace directo (tiene href válido), navegar directamente
          if (href && href !== '#') {
              window.location.href = href;
              return;
          }
          
          // Si la categoría tiene subcategorías, abrir el megamenú lateral
          if (catKey) {
              var categoria = categorias.find(cat => cat.key === catKey);
              if (categoria && categoria.subcategories && categoria.subcategories.length > 0) {
                  openMegamenu(categoria);
                  
                  // Marcar categoría como activa
                  $('.sidebar-category-item').removeClass('active');
                  $this.addClass('active');
              }
          }
      });
      
      // Función para abrir el megamenú lateral con el contenido de la categoría
      function openMegamenu(categoria) {
          var $megamenu = $('#sidebarMegamenu');
          var $megamenuContent = $('#megamenuContent');
          var $megamenuTitle = $('#megamenuTitle');
          
          // Establecer título
          $megamenuTitle.text(categoria.name);
          
          // Limpiar contenido anterior
          $megamenuContent.empty();
          
          // Agregar botón "Ver todo"
          if (categoria.href) {
              $megamenuContent.append(`
                  <div class="megamenu-section">
                      <a href="${categoria.href}" class="megamenu-view-all" style="display: block; margin-bottom: 0;">
                          <i class="fas fa-th-large"></i> Ver todo ${categoria.name}
                      </a>
                  </div>
              `);
          }
          
          // Crear secciones por subcategoría
          categoria.subcategories.forEach(function(subcat) {
              var sectionHtml = `
                  <div class="megamenu-section">
                      <div class="megamenu-section-title">
                          <i class="fas fa-folder-open"></i>
                          ${subcat.name}
                      </div>
              `;
              
              // Si tiene items, mostrarlos
              if (subcat.items && subcat.items.length > 0) {
                  sectionHtml += '<ul class="megamenu-items">';
                  subcat.items.forEach(function(item) {
                      sectionHtml += `
                          <li class="megamenu-item">
                              <a href="${item.href}" class="megamenu-item-link">
                                  <i class="fas fa-chevron-right"></i>
                                  ${item.description}
                              </a>
                          </li>
                      `;
                  });
                  sectionHtml += '</ul>';
              } else if (subcat.href) {
                  // Si no tiene items pero tiene href, mostrar un mensaje
                  sectionHtml += `
                      <p class="megamenu-no-items">
                          <i class="fas fa-info-circle"></i> 
                          Ver todos los productos de esta categoría
                      </p>
                  `;
              }
              
              // Botón "Ver todo" de la subcategoría
              if (subcat.href) {
                  sectionHtml += `
                      <a href="${subcat.href}" class="megamenu-view-all">
                          <i class="fas fa-arrow-right"></i> Ver todo ${subcat.name}
                      </a>
                  `;
              }
              
              sectionHtml += '</div>';
              $megamenuContent.append(sectionHtml);
          });
          
          // Mostrar el megamenú con animación
          setTimeout(function() {
              $megamenu.addClass('active');
          }, 50);
      }
      
      // Función para cerrar el megamenú lateral
      function closeMegamenu() {
          var $megamenu = $('#sidebarMegamenu');
          $megamenu.removeClass('active');
          $('.sidebar-category-item').removeClass('active');
      }
      
      // Manejador del botón cerrar megamenú
      $('#megamenuClose').on('click', function(e) {
          e.preventDefault();
          closeMegamenu();
      });
    
      // Función para abrir sidebar
      function openSidebar() {
          $('#sidebarOverlay').addClass('active');
          $('#sidebarMenu').addClass('active');
          $('body').addClass('sidebar-open');
      }
    
      // Función para cerrar sidebar
      function closeSidebar() {
          $('#sidebarOverlay').removeClass('active');
          $('#sidebarMenu').removeClass('active');
          $('body').removeClass('sidebar-open');
          
          // Cerrar el megamenú también
          closeMegamenu();
          
          // Limpiar estados activos
          $('.sidebar-category-item').removeClass('active');
      }
    
      // Cerrar sidebar/megamenu con tecla ESC
      $(document).on('keydown', function(e) {
          if (e.key === 'Escape') {
              // Si el megamenú está abierto, cerrarlo primero
              if ($('#sidebarMegamenu').hasClass('active')) {
                  closeMegamenu();
              } 
              // Si el sidebar está abierto, cerrarlo
              else if ($('#sidebarMenu').hasClass('active')) {
                  closeSidebar();
              }
          }
      });
    
    });
    
    // =========================================
    // Inicialización del Carrusel de Banners
    // ========================================
    
    function sandosLoader() {
    return ".sandos_loader_body";
    }
    
    // Ocultar loader cuando la página está cargada
    function hideSandosLoader() {
    $('.sandos_loader_body').hide();
    }
    
    // Mostrar loader
    function showSandosLoader() {
    $('.sandos_loader_body').show();
    }
    
    // Ocultar loader con efecto fade
    function fadeOutSandosLoader() {
    $('.sandos_loader_body').fadeOut('slow', function() {
      $(this).hide();
    });
    }
    
    // Mostrar loader con efecto fade
    function fadeInSandosLoader() {
    $('.sandos_loader_body').fadeIn('slow');
    }
    
    // Inicializar loader cuando el DOM está listo
    $(document).ready(function() {
    // Ocultar loader por defecto
    hideSandosLoader();
    
    // Opcional: Configurar eventos personalizados
    $(window).on('load', function() {
      // Ocultar loader cuando todo está cargado
      setTimeout(function() {
        fadeOutSandosLoader();
      }, 500); // Delay de 500ms para mostrar la animación
    });
    });
    
    // =========================================
    // Breadcrumb dinámico
    // =========================================
    
    /**
    * Genera un breadcrumb dinámico basado en la URL actual
    */
    function generateDynamicBreadcrumb() {
    const breadcrumbContainer = document.getElementById('dynamicBreadcrumb');
    
    if (!breadcrumbContainer) {
      return;
    }
    
    // Obtener la ruta actual
    const pathname = window.location.pathname;
    
    // Limpiar el breadcrumb existente
    breadcrumbContainer.innerHTML = '';
    
    // Agregar Home siempre
    addBreadcrumbItem(breadcrumbContainer, 'Home', '/', false);
    
    // Si estamos en la home, no agregar más items
    if (pathname === '/' || pathname === '/index.html') {
      return;
    }
    
    // Extraer el nombre del archivo sin extensión
    let pageName = pathname.split('/').pop().replace('.html', '');
    
    // Si no hay nombre de página, salir
    if (!pageName || pageName === '') {
      return;
    }
    
    // Parsear la estructura: categoria-subcategoria o categoria-subcategoria-detalle
    const parts = pageName.split('-');
    
    if (parts.length >= 2) {
      // Buscar la categoría padre (primera palabra repetida)
      const categoria = parts[0];
      
      // Crear array con el resto de las partes para la subcategoría
      const subcategoriaParts = parts.slice(1);
      
      // Agregar separador
      addBreadcrumbSeparator(breadcrumbContainer);
      
      // Agregar categoría padre
      const categoriaFormatted = formatBreadcrumbText(categoria);
      // En producción, las URLs no tienen extensión .html
      const categoriaUrl = `/${categoria}`;
      addBreadcrumbItem(breadcrumbContainer, categoriaFormatted, categoriaUrl, false);
      
      // Si hay subcategoría
      if (subcategoriaParts.length > 0) {
        // Agregar separador
        addBreadcrumbSeparator(breadcrumbContainer);
        
        // Unir las partes de la subcategoría
        const subcategoria = subcategoriaParts.join(' ');
        const subcategoriaFormatted = formatBreadcrumbText(subcategoria);
        
        // La subcategoría es el item activo (sin link)
        addBreadcrumbItem(breadcrumbContainer, subcategoriaFormatted, null, true);
      }
    } else {
      // Si no hay estructura de categoría-subcategoría, mostrar el nombre de la página
      addBreadcrumbSeparator(breadcrumbContainer);
      const pageFormatted = formatBreadcrumbText(pageName);
      addBreadcrumbItem(breadcrumbContainer, pageFormatted, null, true);
    }
    }
    
    /**
    * Formatea el texto del breadcrumb: capitaliza y limpia guiones
    */
    function formatBreadcrumbText(text) {
    return text
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    }
    
    /**
    * Agrega un item al breadcrumb
    */
    function addBreadcrumbItem(container, text, url, isActive) {
    const li = document.createElement('li');
    
    if (isActive) {
      // Item activo (sin link)
      li.className = 'breadcrumb_sandos_active';
      li.textContent = text;
    } else {
      // Item con link
      li.className = '';
      const a = document.createElement('a');
      a.href = url;
      a.textContent = text;
      a.setAttribute('aria-label', text);
      li.appendChild(a);
    }
    
    container.appendChild(li);
    }
    
    /**
    * Agrega un separador al breadcrumb
    */
    function addBreadcrumbSeparator(container) {
    const li = document.createElement('li');
    li.className = 'breadcrumb_sandos_separator';
    li.textContent = '›';
    
    container.appendChild(li);
    }
    
    // Ejecutar breadcrumb cuando el DOM esté listo
    document.addEventListener('DOMContentLoaded', function() {
    generateDynamicBreadcrumb();
    });
    
    // =========================================
    // Función principal para calcular y mostrar precio anterior tachado
    // =========================================
    function addPreviousPrice() {
      // Buscar todas las tarjetas de producto que tengan descuento
      const productCards = document.querySelectorAll('.product-box');
      
      productCards.forEach(card => {
        // Buscar la etiqueta de descuento (ej: -20%)
        const discountLabel = card.querySelector('.new-label3 div');
        if (!discountLabel) return;
        
        const discountText = discountLabel.textContent.trim();
        const discountMatch = discountText.match(/-(\d+)%/);
        if (!discountMatch) return;
        
        const discountPercent = parseInt(discountMatch[1]);
        
        // Buscar el precio actual
        const priceElement = card.querySelector('.precios span');
        if (!priceElement) return;
        
        const currentPriceText = priceElement.textContent.trim();
        const priceMatch = currentPriceText.match(/\$([\d.,]+)/);
        if (!priceMatch) return;
        
        // Convertir precio a número (remover puntos y comas)
        const currentPrice = parseFloat(priceMatch[1].replace(/[.,]/g, ''));
        
        // Calcular precio anterior
        const previousPrice = currentPrice / (1 - discountPercent / 100);
        
        // Formatear precio anterior
        const formattedPreviousPrice = Math.round(previousPrice).toLocaleString('es-CL');
        
        // Verificar si ya existe el precio anterior
        if (card.querySelector('.precio-anterior')) return;
        
        // Crear elemento del precio anterior
        const previousPriceElement = document.createElement('div');
        previousPriceElement.className = 'precio-anterior';
        
        // Crear el texto "Antes:" sin subrayado en su propia línea
        const antesText = document.createElement('div');
        antesText.textContent = 'Antes: ';
        antesText.style.textDecoration = 'none';
        antesText.style.fontSize = '0.72em';
        antesText.style.color = '#adb5bd';
        antesText.style.textAlign = 'center';
        antesText.style.width = '100%';
        antesText.style.marginBottom = '2px';
        
        // Crear el precio con subrayado en su propia línea
        const precioText = document.createElement('div');
        precioText.textContent = `$${formattedPreviousPrice}`;
        precioText.style.textDecoration = 'line-through';
        precioText.style.fontSize = '0.65em';
        precioText.style.color = '#6c757d';
        precioText.style.textAlign = 'center';
        precioText.style.width = '100%';
        
        // Agregar ambos elementos al contenedor
        previousPriceElement.appendChild(antesText);
        previousPriceElement.appendChild(precioText);
        
        // Insertar antes del precio actual (arriba)
        priceElement.parentNode.insertBefore(previousPriceElement, priceElement);
      });
    }
    
    // =========================================
    // Función para agregar div invisible cuando no hay precio anterior
    // =========================================
    function addCompensatoryDiv() {
      const productCards = document.querySelectorAll('.product-box');
      productCards.forEach(card => {
        const priceContainer = card.querySelector('.precios');
        if (!priceContainer) return;
        
        // Verificar si ya tiene precio anterior
        const previousPrice = card.querySelector('.precio-anterior');
        if (previousPrice) return;
        
        // Verificar si ya tiene el div compensatorio
        if (priceContainer.querySelector('.oferta-compensatory')) return;
        
        // Crear div invisible para compensar altura
        const compensatoryDiv = document.createElement('div');
        compensatoryDiv.className = 'oferta-compensatory';
        compensatoryDiv.style.height = '20px';
        compensatoryDiv.style.visibility = 'hidden';
        compensatoryDiv.style.margin = '0';
        compensatoryDiv.style.padding = '0';
        
        // Insertar al inicio del contenedor de precios
        priceContainer.insertBefore(compensatoryDiv, priceContainer.firstChild);
      });
    }
    
    // =========================================
    // Función para balancear altura de tarjetas de producto
    // =========================================
    function balanceProductCards() {
      const productCards = document.querySelectorAll('.product-box');
      
      productCards.forEach(card => {
        const productDetail = card.querySelector('.product-detail.product-detail2');
        if (!productDetail) return;
        
        const productName = productDetail.querySelector('span');
        if (!productName) return;
        
        // Verificar si ya tiene una línea de balanceo
        if (productDetail.querySelector('.balance-line')) return;
        
        // Calcular la altura del texto
        const computedStyle = window.getComputedStyle(productName);
        const lineHeight = parseFloat(computedStyle.lineHeight);
        const textHeight = productName.offsetHeight;
        const numberOfLines = Math.round(textHeight / lineHeight);
        
        // Si tiene menos de 3 líneas, agregar línea de balanceo
        if (numberOfLines < 3) {
          const balanceLine = document.createElement('div');
          balanceLine.className = 'balance-line';
          balanceLine.style.height = lineHeight + 'px';
          balanceLine.style.visibility = 'hidden';
          balanceLine.style.margin = '0';
          balanceLine.style.padding = '0';
          
          // Insertar después del nombre del producto
          productDetail.appendChild(balanceLine);
        }
      });
    }
    
    // =========================================
    // Función para agregar clase CSS a tarjetas sin precio anterior
    // =========================================
    function addNoPreviousPriceClass() {
      const productCards = document.querySelectorAll('.product-box');
      
      productCards.forEach(card => {
        const priceContainer = card.querySelector('.precios');
        if (!priceContainer) return;
        
        const previousPrice = card.querySelector('.precio-anterior');
        
        // Si NO tiene precio anterior, agregar clase CSS
        if (!previousPrice) {
          priceContainer.classList.add('no-previous-price');
        } else {
          priceContainer.classList.remove('no-previous-price');
        }
      });
    }
    
    // =========================================
    // ACTIVACIÓN AUTOMÁTICA
    // =========================================
    
    // Ejecutar cuando el DOM esté listo
    document.addEventListener('DOMContentLoaded', function() {
      addPreviousPrice();
      balanceProductCards();
      addNoPreviousPriceClass();
      addCompensatoryDiv();
    });
    
    // Ejecutar también cuando se cargue contenido dinámico
    const balanceObserver = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.addedNodes.length > 0) {
          setTimeout(function() {
            addPreviousPrice();
            balanceProductCards();
            addNoPreviousPriceClass();
            addCompensatoryDiv();
          }, 100);
        }
      });
    });
    
    balanceObserver.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    // Ejecutar también cuando se cargue contenido dinámico (observador adicional)
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.addedNodes.length > 0) {
          setTimeout(addPreviousPrice, 100);
        }
      });
    });
    
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
    
    
    // Exportar funciones para uso global
    window.sandosLoader = sandosLoader;
    window.hideSandosLoader = hideSandosLoader;
    window.showSandosLoader = showSandosLoader;
    window.fadeOutSandosLoader = fadeOutSandosLoader;
    window.fadeInSandosLoader = fadeInSandosLoader;
    window.generateDynamicBreadcrumb = generateDynamicBreadcrumb;
    window.formatBreadcrumbText = formatBreadcrumbText;
    window.addBreadcrumbItem = addBreadcrumbItem;
    window.addBreadcrumbSeparator = addBreadcrumbSeparator;
    
    // Sobrescribir método WebSphinxLanding.dibuja para usar col-lg-2 (6 columnas) en lugar de col-lg-3 (4 columnas)
    
    WebSphinxLanding.dibuja = function (param) {
      // Inyectar estilos CSS personalizados para landing
      if (!document.getElementById('landing-custom-styles')) {
        const style = document.createElement('style');
        style.id = 'landing-custom-styles';
        style.textContent = `
          /* Estilos personalizados para landing pages */
          .landing .product .product-box {
            width: 100% !important;
            max-width: 100% !important;
          }
          
          /* Ajustar el contenedor de productos para mejor distribución */
          .landing .shop_wrapper.grid_4 {
            gap: 15px;
          }
          
          /* Asegurar que las imágenes mantengan proporción */
          .landing .product-box .product-imgbox img {
            width: 100% !important;
            height: auto !important;
            object-fit: contain;
          }
          
          /* Mejorar el espaciado en dispositivos grandes */
          @media (min-width: 992px) {
            .landing .col-lg-2 {
              padding-left: 8px;
              padding-right: 8px;
            }
          }
          
          /* Ajustar padding del product-box */
          .landing .product .product-box {
            padding: 12px !important;
          }
        `;
        document.head.appendChild(style);
      }
    
      let div = $(".landing");
      div.html("");
    
      let col = $('<div/>').addClass("col-lg-12 mt-2").addClass("col-md-12 mt-2");
      div.append(col);
    
      if (param.path_imagen != null) {
        col.append(
          $("<img/>")
            .attr("src", param.path_imagen)
            .addClass("img-fluid mt-2 mb-2")
            .addClass("d-none")
            .addClass("d-lg-block")
            .addClass("")
            .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
        );
        col.append(
          $("<img/>")
            .attr("src", param.path_imagen_mobile)
            .addClass("img-fluid mt-2 mb-2")
            .addClass("d-lg-none")
            .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
        );
      } else {
        col.append($("<div/>").addClass("shop_title").append($("<h1/>").append(param.landing)));
      }
    
      for (let ds of param.datasource) {
        if (ds.path_imagen != null) {
          col.append(
            $("<img/>")
              .attr("src", ds.path_imagen)
              .addClass("img-fluid")
              .addClass("d-none")
              .addClass("d-lg-block")
              .css({ "max-width": "1620px", "max-height": "240px", "width": "100%", "height": "auto", "border-radius": "10px" })
          );
          col.append(
            $("<img/>")
              .attr("src", ds.path_imagen_mobile)
              .addClass("img-fluid")
              .addClass("d-lg-none")
          );
        }
        let productos = $("<div/>").addClass("row mt-5 mb-3 justify-content-center").addClass("shop_wrapper").addClass("grid_4").addClass("page_producto");
        col.append(productos);
        for (let p of ds.producto) {
          productos.append($("<div/>").addClass("col-lg-2").addClass("col-md-4").addClass("col-sm-6").append(WebSphinxFiltro.dibujaCaluga(p)));
        }
      }
    };
    
    // ============================================================================
    // RENDERIZADO DINÁMICO DE PRODUCTOS DESDE MOCK DATA
    // ============================================================================
    
    /**
     * Función para renderizar el banner de landing desde mockLandingData
     * Soporta imágenes diferentes para desktop y mobile
     */
    function renderLandingBanner() {
      const bannerContainer = document.getElementById('landing-banner');
      const bannerImg = document.getElementById('landing-banner-img');
      
      if (!bannerContainer || !bannerImg) {
        return;
      }
      
      // Verificar que tenemos datos
      if (typeof mockLandingData === 'undefined' || !mockLandingData || !mockLandingData.resultado) {
        return;
      }
      
      const resultado = mockLandingData.resultado;
      
      // Verificar si hay imagen de banner
      if (resultado.path_imagen) {
        // Detectar si es mobile o desktop
        const isMobile = window.innerWidth <= 768;
        const bannerSrc = isMobile && resultado.path_imagen_mobile 
          ? resultado.path_imagen_mobile 
          : resultado.path_imagen;
        
        bannerImg.src = bannerSrc;
        bannerImg.alt = resultado.landing || 'Landing Banner';
        bannerContainer.style.display = 'block';
      } else {
        bannerContainer.style.display = 'none';
      }
    }
    
    /**
     * Función para renderizar productos dinámicamente desde mockLandingData
     */
    function renderProductsFromMockData() {
      const container = document.getElementById('products-container');
      if (!container) {
        return;
      }
      
      // Limpiar contenedor
      container.innerHTML = '';
      
      // Verificar que tenemos datos
      if (typeof mockLandingData === 'undefined' || !mockLandingData || !mockLandingData.resultado || !mockLandingData.resultado.datasource) {
        return;
      }
      
      // Iterar sobre cada datasource
      mockLandingData.resultado.datasource.forEach(datasource => {
        // Verificar que el datasource tiene productos
        if (!datasource.producto || datasource.producto.length === 0) {
          return; // Skip si no hay productos
        }
        
        // Iterar sobre cada producto
        datasource.producto.forEach(producto => {
          // Calcular descuento si hay oferta
          let descuento = '';
          if (producto.oferta && producto.descuento > 0) {
            descuento = `-${producto.descuento}%`;
          } else if (producto.nuevo) {
            descuento = 'Nuevo';
          }
          
          // Determinar si muestra "Envio rapido" o "Entrega Diferida"
          const envioRapido = !producto.api;
          
          // Crear el HTML del producto
          const productHTML = `
            <div class="col-6 col-md-4 col-lg-2 col-grid-box">
              <div class="product-box">
                <div class="product-imgbox">
                  <div class="product-front mt-5">
                    <a href="${producto.url || '#'}">
                      <img class="img-fluid" alt="${producto.nombre}" src="${producto.foto}">
                    </a>
                    <div class="new-label4">
                      <div><span>${producto.marca}</span></div>
                    </div>
                  </div>
                  ${descuento ? `
                    <div class="new-label3 bg-dark">
                      <div>${descuento}</div>
                    </div>
                  ` : ''}
                  <div class="on-sale3">
                    <div>SKU: <span>${producto.codigo}</span></div>
                  </div>
                  <div class="new-label2">
                    <div><span>${producto.stock_total_fmt}</span> unid</div>
                  </div>
                  ${producto.oferta ? `
                    <div class="on-sale">
                      <div>Oferta</div>
                    </div>
                  ` : ''}
                  ${envioRapido ? `
                    <div class="on-sale-sandos-new">
                      <div>Envio rapido</div>
                    </div>
                  ` : `
                    <div class="on-sale-sandos-new bg-success">
                      <div>Entrega Diferida</div>
                    </div>
                  `}
                </div>
                
                <div class="product-detail product-detail2">
                  <a href="${producto.url || '#'}">
                    <span class="text-dark">${producto.nombre}</span>
                  </a>
                </div>
                
                <div class="price text-dark">
                  $${producto.precio_fmt}
                  <div class="label text-danger">Transferencia o Efectivo</div>
                </div>
              </div>
            </div>
          `;
          
          // Insertar el producto en el contenedor
          container.insertAdjacentHTML('beforeend', productHTML);
        });
      });
    }
    
    // Ejecutar renderizado de banner y productos cuando el DOM esté listo
    document.addEventListener('DOMContentLoaded', function() {
      renderLandingBanner();
      renderProductsFromMockData();
    });
    
    // Actualizar banner al redimensionar ventana (para responsive)
    let resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        renderLandingBanner();
      }, 250);
    });
    
    // Exportar funciones para uso global
    window.renderLandingBanner = renderLandingBanner;
    window.renderProductsFromMockData = renderProductsFromMockData;
    
    // ============================================================================
    // CONTROL DE VISIBILIDAD DE SECCIÓN HOME FEATURES
    // ============================================================================
    
    /**
     * Mostrar la sección de características solo en la página home
     * Esta sección incluye: Despachos, Cuotas, WhatsApp, Post Venta
     */
    (function() {
      // Ejecutar cuando el DOM esté listo
      const hideFeaturesSectionIfNotHome = () => {
        const featuresSection = document.getElementById('home-features-section');
        if (!featuresSection) {
          return; // No existe la sección, no hacer nada
        }
        
        // Obtener la ruta actual
        const currentPath = window.location.pathname.toLowerCase();
        
        // Lista de rutas que se consideran "home"
        const homePatterns = [
          '/',
          '/index.html',
          '/index',
          '/sandoswebsite2025/',
          '/sandoswebsite2025/index.html',
          '/sandoswebsite2025/index'
        ];
        
        // Verificar si la ruta actual coincide con algún patrón de home
        const isHomePage = homePatterns.some(pattern => {
          return currentPath === pattern || currentPath === pattern.toLowerCase();
        });
        
        // Si NO es home, ocultar la sección
        if (!isHomePage) {
          featuresSection.style.display = 'none';
        } else {
          featuresSection.style.display = 'block';
        }
      };
    
      // Ejecutar inmediatamente si el DOM ya está listo
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', hideFeaturesSectionIfNotHome);
      } else {
        hideFeaturesSectionIfNotHome();
      }
    })();
    
    // ============================================================================
    // CONTROL DE LAYOUT PARA PÁGINA DE BOLETA
    // ============================================================================
    
    /**
     * Gestiona el layout dinámico de la página de consulta de boleta
     * - Oculta el contenedor de resultados vacío inicialmente
     * - Centra la card de consulta
     * - Muestra y centra los resultados cuando están disponibles
     */
    (function() {
      // Verificar si estamos en la página de boleta
      const isBoletaPage = window.location.pathname.includes('/boleta') || 
                           window.location.pathname.includes('boleta.html');
      
      if (!isBoletaPage) return;
    
      // Ejecutar cuando el DOM esté listo
      const initBoletaLayout = () => {
        const formCol = document.getElementById('boleta-form-col');
        const resultCol = document.getElementById('boleta-result-col');
        const resultContainer = document.getElementById('resultado-boleta');
        const rowContainer = document.getElementById('boleta-row-container');
    
        if (!formCol || !resultCol || !resultContainer) {
          return;
        }
    
        // Estado inicial: ocultar resultados y centrar formulario
        const setInitialState = () => {
          resultCol.style.display = 'none';
          formCol.classList.remove('col-lg-5');
          formCol.classList.add('col-lg-6');
          rowContainer.classList.add('justify-content-center');
        };
    
        // Estado con resultados: mostrar resultados centrados
        const setResultState = () => {
          // Ocultar el formulario
          formCol.style.display = 'none';
          
          // Mostrar y centrar el resultado
          resultCol.style.display = 'block';
          resultCol.classList.remove('col-lg-6');
          resultCol.classList.add('col-lg-8', 'col-xl-7');
          rowContainer.classList.add('justify-content-center');
        };
    
        // Volver al estado inicial
        const resetToInitialState = () => {
          formCol.style.display = 'block';
          formCol.classList.remove('col-lg-5');
          formCol.classList.add('col-lg-6');
          resultCol.style.display = 'none';
          resultCol.classList.remove('col-lg-8', 'col-xl-7');
          resultCol.classList.add('col-lg-6');
        };
    
        // Establecer estado inicial
        setInitialState();
    
        // Observar cambios en el contenedor de resultados
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type === 'childList' || mutation.type === 'characterData') {
              const hasContent = resultContainer.innerHTML.trim() !== '' && 
                               !resultContainer.innerHTML.includes('Los resultados aparecerán aquí');
              
              if (hasContent) {
                setResultState();
              }
            }
          });
        });
    
        // Configurar el observador
        observer.observe(resultContainer, {
          childList: true,
          subtree: true,
          characterData: true
        });
    
        // Agregar botón para volver al formulario si hay resultados
        const addBackButton = () => {
          const backButtonId = 'boleta-back-button';
          if (document.getElementById(backButtonId)) return;
    
          // Crear contenedor para el botón
          const buttonContainer = document.createElement('div');
          buttonContainer.id = 'boleta-back-button-container';
          buttonContainer.className = 'text-center mt-4';
    
          const backButton = document.createElement('button');
          backButton.id = backButtonId;
          backButton.className = 'btn btn-modern';
          backButton.innerHTML = '<i class="bi bi-arrow-left me-2"></i>Nueva Consulta';
          backButton.onclick = () => {
            resultContainer.innerHTML = '';
            const btnContainer = document.getElementById('boleta-back-button-container');
            if (btnContainer) btnContainer.remove();
            resetToInitialState();
          };
    
          buttonContainer.appendChild(backButton);
          
          // Insertar el botón DESPUÉS del contenedor de resultados, no dentro
          resultCol.appendChild(buttonContainer);
        };
    
        // Detectar cuando se agregan resultados para añadir el botón
        const resultObserver = new MutationObserver(() => {
          const hasContent = resultContainer.innerHTML.trim() !== '' && 
                           !resultContainer.innerHTML.includes('Los resultados aparecerán aquí');
          
          if (hasContent && !document.getElementById('boleta-back-button')) {
            setTimeout(addBackButton, 500);
          }
        });
    
        resultObserver.observe(resultContainer, {
          childList: true,
          subtree: true
        });
      };
    
      // Ejecutar cuando el DOM esté listo
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBoletaLayout);
      } else {
        initBoletaLayout();
      }
    })();
    
    // ============================================================================
    // CONTROL DE LAYOUT PARA PÁGINA DE SEGUIMIENTO
    // ============================================================================
    
    /**
     * Gestiona el layout dinámico de la página de seguimiento de pedido
     * - Oculta el contenedor de resultados vacío inicialmente
     * - Centra el formulario de seguimiento
     * - Muestra y centra los resultados cuando están disponibles
     */
    (function() {
      // Verificar si estamos en la página de seguimiento
      const isSeguimientoPage = window.location.pathname.includes('/seguimiento') || 
                                window.location.pathname.includes('seguimiento.html');
      
      if (!isSeguimientoPage) return;
    
      // Ejecutar cuando el DOM esté listo
      const initSeguimientoLayout = () => {
        const formCol = document.getElementById('seguimiento-form-col');
        const resultCol = document.getElementById('seguimiento-result-col');
        const resultContainer = document.getElementById('resultado-seguimiento');
        const rowContainer = document.getElementById('seguimiento-row-container');
    
        if (!formCol || !resultCol || !resultContainer) {
          return;
        }
    
        // Estado inicial: ocultar resultados y centrar formulario
        const setInitialState = () => {
          resultCol.style.display = 'none';
          formCol.classList.remove('col-lg-5');
          formCol.classList.add('col-lg-6');
          rowContainer.classList.add('justify-content-center');
        };
    
        // Estado con resultados: mostrar resultados centrados
        const setResultState = () => {
          // Ocultar el formulario
          formCol.style.display = 'none';
          
          // Mostrar y centrar el resultado
          resultCol.style.display = 'block';
          resultCol.classList.remove('col-lg-6');
          resultCol.classList.add('col-lg-8', 'col-xl-7');
          rowContainer.classList.add('justify-content-center');
        };
    
        // Volver al estado inicial
        const resetToInitialState = () => {
          formCol.style.display = 'block';
          formCol.classList.remove('col-lg-5');
          formCol.classList.add('col-lg-6');
          resultCol.style.display = 'none';
          resultCol.classList.remove('col-lg-8', 'col-xl-7');
          resultCol.classList.add('col-lg-6');
        };
    
        // Establecer estado inicial
        setInitialState();
    
        // Observar cambios en el contenedor de resultados
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.type === 'childList' || mutation.type === 'characterData') {
              const hasContent = resultContainer.innerHTML.trim() !== '' && 
                               !resultContainer.innerHTML.includes('Los resultados aparecerán aquí');
              
              if (hasContent) {
                setResultState();
              }
            }
          });
        });
    
        // Configurar el observador
        observer.observe(resultContainer, {
          childList: true,
          subtree: true,
          characterData: true
        });
    
        // Agregar botón para volver al formulario si hay resultados
        const addBackButton = () => {
          const backButtonId = 'seguimiento-back-button';
          if (document.getElementById(backButtonId)) return;
    
          // Crear contenedor para el botón
          const buttonContainer = document.createElement('div');
          buttonContainer.id = 'seguimiento-back-button-container';
          buttonContainer.className = 'text-center mt-4';
    
          const backButton = document.createElement('button');
          backButton.id = backButtonId;
          backButton.className = 'btn btn-modern';
          backButton.innerHTML = '<i class="bi bi-arrow-left me-2"></i>Nueva Consulta';
          backButton.onclick = () => {
            resultContainer.innerHTML = '';
            const btnContainer = document.getElementById('seguimiento-back-button-container');
            if (btnContainer) btnContainer.remove();
            resetToInitialState();
          };
    
          buttonContainer.appendChild(backButton);
          
          // Insertar el botón DESPUÉS del contenedor de resultados, no dentro
          resultCol.appendChild(buttonContainer);
        };
    
        // Detectar cuando se agregan resultados para añadir el botón
        const resultObserver = new MutationObserver(() => {
          const hasContent = resultContainer.innerHTML.trim() !== '' && 
                           !resultContainer.innerHTML.includes('Los resultados aparecerán aquí');
          
          if (hasContent && !document.getElementById('seguimiento-back-button')) {
            setTimeout(addBackButton, 500);
          }
        });
    
        resultObserver.observe(resultContainer, {
          childList: true,
          subtree: true
        });
      };
    
      // Ejecutar cuando el DOM esté listo
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSeguimientoLayout);
      } else {
        initSeguimientoLayout();
      }
    })();
    
    // ============================================================================
    // INTERCEPTOR Y REFORMATEADOR DE RESULTADOS DE SEGUIMIENTO
    // ============================================================================
    
    /**
     * Este código intercepta el contenido generado por siteApp.js y lo transforma
     * al formato mejorado con Bootstrap y mejor estructura visual
     */
    (function() {
      // Verificar si estamos en la página de seguimiento
      const isSeguimientoPage = window.location.pathname.includes('/seguimiento') || 
                                window.location.pathname.includes('seguimiento.html');
      
      if (!isSeguimientoPage) return;
    
      // Función para parsear y reformatear el contenido del seguimiento
      const reformatSeguimientoContent = (container) => {
        // Verificar que hay contenido para reformatear
        const oldH2 = container.querySelector('h2');
        if (!oldH2 || oldH2.textContent !== 'Seguimiento') return false;
    
        // Extraer todos los párrafos y listas del formato antiguo
        const oldParagraphs = container.querySelectorAll('p');
        const oldList = container.querySelector('ul');
        const oldLink = container.querySelector('a.btn.btn-primary');
    
        // Objeto para almacenar los datos extraídos
        const data = {
          nroSeguimiento: null,
          fechaEstimada: null,
          transporte: null,
          origen: null,
          destino: null,
          pasos: [],
          urlSeguimiento: null,
          mensaje: null
        };
    
        // Extraer datos de los párrafos
        oldParagraphs.forEach(p => {
          const text = p.textContent.trim();
          if (text.startsWith('Nro de Seguimiento')) {
            data.nroSeguimiento = text.replace('Nro de Seguimiento', '').trim();
          } else if (text.startsWith('Fecha Estimada')) {
            data.fechaEstimada = text.replace('Fecha Estimada', '').trim();
          } else if (text.startsWith('Transporte')) {
            data.transporte = text.replace('Transporte', '').trim();
          } else if (text.startsWith('Origen')) {
            data.origen = text.replace('Origen', '').trim();
          } else if (text.startsWith('Destino')) {
            data.destino = text.replace('Destino', '').trim();
          } else if (text !== 'Detalle') {
            // Podría ser un mensaje general
            if (text && !text.startsWith('Nro') && !text.startsWith('Fecha') && 
                !text.startsWith('Transporte') && !text.startsWith('Origen') && 
                !text.startsWith('Destino')) {
              data.mensaje = text;
            }
          }
        });
    
        // Extraer pasos del historial
        if (oldList) {
          const items = oldList.querySelectorAll('li');
          items.forEach(li => {
            const text = li.textContent.trim();
            const parts = text.split(' - ');
            if (parts.length === 2) {
              data.pasos.push({
                estado: parts[0].trim(),
                fecha: parts[1].trim()
              });
            }
          });
        }
    
        // Extraer URL del enlace
        if (oldLink) {
          data.urlSeguimiento = oldLink.getAttribute('href');
        }
    
        // Limpiar el contenedor
        container.innerHTML = '';
    
        // Crear el nuevo HTML con mejor formato usando Cards de Bootstrap
        const fragment = document.createDocumentFragment();
    
        // Card principal que contendrá todo
        const mainCard = document.createElement('div');
        mainCard.className = 'card shadow-sm border-0';
        
        // Header de la card con título
        const cardHeader = document.createElement('div');
        cardHeader.className = 'card-header bg-primary text-white text-center py-3';
        const titleIcon = document.createElement('i');
        titleIcon.className = 'bi bi-truck-front me-2';
        const titleText = document.createElement('h4');
        titleText.className = 'mb-0 d-inline';
        titleText.textContent = 'Seguimiento de Pedido';
        cardHeader.appendChild(titleIcon);
        cardHeader.appendChild(titleText);
        mainCard.appendChild(cardHeader);
    
        // Body de la card
        const cardBody = document.createElement('div');
        cardBody.className = 'card-body p-4';
    
        // Mensaje general (si existe)
        if (data.mensaje) {
          const messageDiv = document.createElement('div');
          messageDiv.className = 'alert alert-info mb-4';
          messageDiv.innerHTML = `<i class="bi bi-info-circle me-2"></i>${data.mensaje}`;
          cardBody.appendChild(messageDiv);
        }
    
        // Card de información principal
        if (data.nroSeguimiento || data.fechaEstimada || data.transporte || data.origen || data.destino) {
          const infoCard = document.createElement('div');
          infoCard.className = 'card mb-4 border';
          
          const infoCardHeader = document.createElement('div');
          infoCardHeader.className = 'card-header bg-light';
          infoCardHeader.innerHTML = '<h5 class="mb-0"><i class="bi bi-info-circle me-2"></i>Información del Envío</h5>';
          infoCard.appendChild(infoCardHeader);
    
          const infoList = document.createElement('div');
          infoList.className = 'list-group list-group-flush';
    
          if (data.nroSeguimiento) {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
              <div class="d-flex align-items-center">
                <i class="bi bi-hash text-primary me-3 fs-5"></i>
                <div>
                  <div class="text-muted small">Número de Seguimiento</div>
                  <div class="fw-bold">${data.nroSeguimiento}</div>
                </div>
              </div>
            `;
            infoList.appendChild(item);
          }
    
          if (data.fechaEstimada) {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
              <div class="d-flex align-items-center">
                <i class="bi bi-calendar-event text-success me-3 fs-5"></i>
                <div>
                  <div class="text-muted small">Fecha Estimada de Entrega</div>
                  <div class="fw-bold">${data.fechaEstimada}</div>
                </div>
              </div>
            `;
            infoList.appendChild(item);
          }
    
          if (data.transporte) {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
              <div class="d-flex align-items-center">
                <i class="bi bi-truck text-info me-3 fs-5"></i>
                <div>
                  <div class="text-muted small">Empresa de Transporte</div>
                  <div class="fw-bold">${data.transporte}</div>
                </div>
              </div>
            `;
            infoList.appendChild(item);
          }
    
          if (data.origen) {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
              <div class="d-flex align-items-center">
                <i class="bi bi-geo-alt text-warning me-3 fs-5"></i>
                <div>
                  <div class="text-muted small">Origen</div>
                  <div class="fw-bold">${data.origen}</div>
                </div>
              </div>
            `;
            infoList.appendChild(item);
          }
    
          if (data.destino) {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            item.innerHTML = `
              <div class="d-flex align-items-center">
                <i class="bi bi-flag text-danger me-3 fs-5"></i>
                <div>
                  <div class="text-muted small">Destino</div>
                  <div class="fw-bold">${data.destino}</div>
                </div>
              </div>
            `;
            infoList.appendChild(item);
          }
    
          infoCard.appendChild(infoList);
          cardBody.appendChild(infoCard);
        }
    
        // Card de historial de estados
        if (data.pasos && data.pasos.length > 0) {
          const timelineCard = document.createElement('div');
          timelineCard.className = 'card border';
          
          const timelineHeader = document.createElement('div');
          timelineHeader.className = 'card-header bg-light';
          timelineHeader.innerHTML = '<h5 class="mb-0"><i class="bi bi-clock-history me-2"></i>Historial de Estados</h5>';
          timelineCard.appendChild(timelineHeader);
    
          const timeline = document.createElement('div');
          timeline.className = 'list-group list-group-flush';
    
          data.pasos.forEach((paso, index) => {
            const item = document.createElement('div');
            item.className = 'list-group-item';
            
            // Primer elemento (más reciente) destacado
            if (index === 0) {
              item.classList.add('bg-light', 'border-start', 'border-success', 'border-4');
              item.innerHTML = `
                <div class="d-flex align-items-start">
                  <i class="bi bi-check-circle-fill text-success me-3 fs-5"></i>
                  <div class="flex-grow-1">
                    <div class="fw-bold text-success">${paso.estado}</div>
                    <div class="text-muted small mt-1"><i class="bi bi-clock me-1"></i>${paso.fecha}</div>
                  </div>
                </div>
              `;
            } else {
              item.innerHTML = `
                <div class="d-flex align-items-start">
                  <i class="bi bi-circle text-secondary me-3 fs-6"></i>
                  <div class="flex-grow-1">
                    <div class="fw-semibold">${paso.estado}</div>
                    <div class="text-muted small mt-1"><i class="bi bi-clock me-1"></i>${paso.fecha}</div>
                  </div>
                </div>
              `;
            }
            
            timeline.appendChild(item);
          });
    
          timelineCard.appendChild(timeline);
          cardBody.appendChild(timelineCard);
        }
    
        // Agregar body a la card principal
        mainCard.appendChild(cardBody);
    
        // Footer con botón más información (si existe)
        if (data.urlSeguimiento) {
          const cardFooter = document.createElement('div');
          cardFooter.className = 'card-footer bg-light text-center p-3';
          
          const linkButton = document.createElement('a');
          linkButton.href = data.urlSeguimiento;
          linkButton.target = '_blank';
          linkButton.className = 'btn btn-primary btn-lg px-5';
          linkButton.innerHTML = '<i class="bi bi-box-arrow-up-right me-2"></i>Más Información en Transporte';
          
          cardFooter.appendChild(linkButton);
          mainCard.appendChild(cardFooter);
        }
    
        // Agregar la card principal al fragment
        fragment.appendChild(mainCard);
    
        // Insertar el nuevo contenido
        container.appendChild(fragment);
        
        return true;
      };
    
      // Configurar el observador para interceptar cambios
      const setupInterceptor = () => {
        const resultContainer = document.getElementById('resultado-seguimiento');
        if (!resultContainer) {
          return;
        }
    
        // Bandera para evitar loops infinitos
        let isReformatting = false;
    
        const observer = new MutationObserver((mutations) => {
          // Si estamos reformateando, ignorar
          if (isReformatting) return;
    
          mutations.forEach((mutation) => {
            if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
              // Verificar si se agregó contenido en formato antiguo
              const hasOldFormat = resultContainer.querySelector('h2')?.textContent === 'Seguimiento';
              
              if (hasOldFormat) {
                isReformatting = true;
                
                // Dar un pequeño delay para que el contenido se cargue completamente
                setTimeout(() => {
                  reformatSeguimientoContent(resultContainer);
                  isReformatting = false;
                }, 100);
              }
            }
          });
        });
    
        observer.observe(resultContainer, {
          childList: true,
          subtree: true
        });
      };
    
      // Ejecutar cuando el DOM esté listo
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', setupInterceptor);
      } else {
        setupInterceptor();
      }
    })();
    
    // ============================================================================
    // ZOOM AUTOMÁTICO PARA RESOLUCIONES 4K Y 3072px
    // ============================================================================
    
    /**
     * Aplica un zoom de 125% automático para resoluciones específicas
     * Esto es más eficiente que ajustar cada elemento con CSS
     */
    (function() {
      const applyResolutionZoom = () => {
        const screenWidth = window.innerWidth;
        const screenHeight = window.innerHeight;
        
        // Detectar si es 4K (3840x2160 aprox) o 3072px
        const is4K = screenWidth >= 3840 && screenWidth <= 3860;
        const is3K = screenWidth >= 3060 && screenWidth <= 3080;
        
        if (is4K || is3K) {
          // Aplicar zoom de 125%
          document.body.style.zoom = '125%';
        } else {
          // Resetear zoom para otras resoluciones
          document.body.style.zoom = '100%';
        }
      };
      
      // Aplicar al cargar
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', applyResolutionZoom);
      } else {
        applyResolutionZoom();
      }
      
      // Reajustar si cambia el tamaño de ventana
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(applyResolutionZoom, 250);
      });
    })();
      
      // Brands carousel (Las Mejores Marcas)
      $('.brands-slider').slick({
        arrows: true,
        dots: false,
        infinite: true,
        speed: 300,
        slidesToShow: 4,
        slidesToScroll: 1,
        responsive: [
          { breakpoint: 1200, settings: { slidesToShow: 4 } },
          { breakpoint: 992,  settings: { slidesToShow: 3 } },
          { breakpoint: 768,  settings: { slidesToShow: 2 } },
          { breakpoint: 576,  settings: { slidesToShow: 1 } }
        ]
      });
    
    // WhatsApp floating button handler
    document.addEventListener('DOMContentLoaded', function () {
      try {
        var whatsappEl = document.getElementById('whatsapp-button');
        if (!whatsappEl) return;
    
        var phone = whatsappEl.getAttribute('data-phone') || window.SANDOS_WHATSAPP_PHONE || '56938931529';
        var message = whatsappEl.getAttribute('data-message') || 'Hola, necesito ayuda con mi compra.';
        var url = 'https://wa.me/' + String(phone).replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(message);
    
        whatsappEl.setAttribute('href', url);
        whatsappEl.setAttribute('target', '_blank');
        whatsappEl.addEventListener('click', function (e) {
          e.preventDefault();
          window.open(url, '_blank', 'noopener');
        });
      } catch (err) {
        // WhatsApp init error
      }
    });
    
    // ================================================================
    // Shipping info cards are now handled by backend using data-component-showif
    // No JavaScript needed - the backend shows/hides based on PRODUCTO.api
    // ================================================================
    // ================================================================
    // Mobile: Copy product title above main image
    // Only visible on mobile (max-width: 991px)
    // ================================================================
    (function () {
      function addMobileTitle() {
        if (window.innerWidth > 991) {
          // Remove mobile title on desktop
          var existing = document.querySelector('.section-big-pt-space .col-lg-5 .mobile-product-title');
          if (existing) existing.remove();
          return;
        }
        
        var imageCol = document.querySelector('.section-big-pt-space .col-lg-5');
        var titleEl = document.querySelector('.section-big-pt-space .product-right .pro-group:first-child h1');
        
        if (!imageCol || !titleEl) return;
        
        // Check if already exists
        if (imageCol.querySelector('.mobile-product-title')) return;
        
        var titleText = titleEl.textContent || titleEl.innerText;
        if (!titleText.trim()) return;
        
        var mobileTitle = document.createElement('div');
        mobileTitle.className = 'mobile-product-title';
        mobileTitle.textContent = titleText;
        
        // Insert before the image slider
        var slider = imageCol.querySelector('.product-right-slick');
        if (slider) {
          imageCol.insertBefore(mobileTitle, slider);
        } else {
          imageCol.insertBefore(mobileTitle, imageCol.firstChild);
        }
      }
      
      function init() {
        try {
          if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', function () {
              setTimeout(addMobileTitle, 100);
            });
          } else {
            setTimeout(addMobileTitle, 100);
          }
          
          // Update on resize
          var resizeTimer;
          window.addEventListener('resize', function () {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(addMobileTitle, 150);
          });
          
          // Watch for dynamic content
          try {
            var obs = new MutationObserver(function () {
              Promise.resolve().then(addMobileTitle);
            });
            obs.observe(document.body, { childList: true, subtree: true });
          } catch (_) {}
        } catch (_) {}
      }
      
      init();
    })();
  
  // 1. Obtener familia del producto
  function obtenerFamilia() {
    const metaItems = document.querySelectorAll('.product-meta-horizontal .meta-item');
    for (const item of metaItems) {
      if (item.textContent.includes('Familia:')) {
        return item.textContent.replace('Familia:', '').trim();
      }
    }
    return null;
  }
  
  // 2. Buscar categoría en menuCategoriesData
  function obtenerCategoria(nombre) {
    if (!menuCategoriesData?.categories) return null;
    
    const busqueda = nombre.toLowerCase();
    
    for (const cat of menuCategoriesData.categories) {
      if (!cat.subcategories) continue;
      
      for (const sub of cat.subcategories) {
        if (!sub.items) continue;
        
        for (const item of sub.items) {
          if (item.description?.toLowerCase() === busqueda) {
            return { href: item.href, nombre: item.description };
          }
        }
      }
    }
    return null;
  }
  
  // 3. Generar HTML del breadcrumb de productos
  function crearBreadcrumb(categoria) {
    return `
      <div class="container-lg mt-2">
        <div class="breadcrumb_product_sandos">
          <ul class="breadcrumb_product_sandos_list">
            <li><a href="/">Home</a></li>
            <li class="breadcrumb_product_sandos_separator">›</li>
            <li><a href="${categoria.href.replace('https://sandos.cl', '')}">${categoria.nombre}</a></li>
          </ul>
        </div>
      </div>`;
  }
  
  // 4. Actualizar breadcrumb en el DOM
  function actualizarBreadcrumb() {
    const familia = obtenerFamilia();
    if (!familia) {
      return;
    }
    
    const categoria = obtenerCategoria(familia);
    if (!categoria) {
      return;
    }
    
    const html = crearBreadcrumb(categoria);
    const contenedor = document.getElementById('breadcrumb-producto-container');
    
    if (contenedor) {
      contenedor.innerHTML = html;
    }
  }
  
  // Ejecutar en páginas de producto
  if (window.location.pathname.includes('/producto/')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', actualizarBreadcrumb);
    } else {
      actualizarBreadcrumb();
    }
  }
  
  // ============================================================================
  // ESTIMADOR DE FECHA DE ENVÍO - TOGGLE Y CARGA DE DATOS
  // ============================================================================
  
  let regionesData = [];
  let comunasData = [];
  let couriersData = [];
  let productoIdTemp = null;
  let productoAgregadoTemp = false;
  
  function initShippingEstimator() {
    const toggle = document.getElementById('shippingEstimatorToggle');
    const content = document.getElementById('shippingEstimatorContent');
    const regionSelect = document.getElementById('shippingRegion');
    const comunaSelect = document.getElementById('shippingComuna');
    
    if (!toggle || !content) {
      return;
    }
    
    // Obtener ID del producto actual
    const carroBtn = document.getElementById('carro_agregar');
    if (carroBtn && carroBtn.getAttribute('prod')) {
      productoIdTemp = parseInt(carroBtn.getAttribute('prod'));
    }
    
    // Toggle para abrir/cerrar
    toggle.addEventListener('click', function() {
      toggle.classList.toggle('active');
      content.classList.toggle('active');
      
      // Cargar datos solo cuando se abre por primera vez
      if (content.classList.contains('active') && regionesData.length === 0) {
        cargarRegionesYComunas();
      }
    });
    
    // Evento para cambio de región
    if (regionSelect) {
      regionSelect.addEventListener('change', function() {
        const regionId = this.value;
        cargarComunasPorRegion(regionId);
      });
    }
    
    // Evento para cambio de comuna
    if (comunaSelect) {
      comunaSelect.addEventListener('change', function() {
        const comunaId = this.value;
        if (comunaId) {
          cargarCouriers(comunaId);
        }
      });
    }
  }
  
  function cargarRegionesYComunas() {
    WebAxios.sendGET('/servicio/comuna', null, null, true).then(resp => {
      if (resp.isOK()) {
        const data = resp.data.resultado;
        regionesData = data.region || [];
        comunasData = data.comuna || [];
        llenarSelectRegiones();
      }
    });
  }
  
  function llenarSelectRegiones() {
    const regionSelect = document.getElementById('shippingRegion');
    
    if (!regionSelect) {
      return;
    }
    
    // Limpiar opciones existentes (excepto la primera)
    regionSelect.innerHTML = '<option value="">Selecciona una región</option>';
    
    // Ordenar regiones alfabéticamente
    const regionesOrdenadas = [...regionesData].sort((a, b) => 
      a.region.localeCompare(b.region)
    );
    
    // Agregar cada región como opción
    regionesOrdenadas.forEach(region => {
      const option = document.createElement('option');
      option.value = region.id_region;
      option.textContent = region.region;
      regionSelect.appendChild(option);
    });
  }
  
  function cargarComunasPorRegion(regionId) {
    const comunaSelect = document.getElementById('shippingComuna');
    if (!comunaSelect) return;
    
    // Limpiar el selector de comunas
    comunaSelect.innerHTML = '<option value="">Selecciona una comuna</option>';
    
    // Limpiar resultados de couriers
    limpiarCouriers();
    
    if (!regionId) {
      // Si no hay región seleccionada, deshabilitar comunas
      comunaSelect.disabled = true;
      return;
    }
    
    // Filtrar comunas por región
    const comunasFiltradas = comunasData.filter(
      comuna => comuna.id_region == regionId
    );
    
    // Ordenar comunas alfabéticamente
    const comunasOrdenadas = [...comunasFiltradas].sort((a, b) => 
      a.comuna.localeCompare(b.comuna)
    );
    
    // Agregar cada comuna como opción
    comunasOrdenadas.forEach(comuna => {
      const option = document.createElement('option');
      option.value = comuna.id_comuna;
      option.textContent = comuna.comuna;
      comunaSelect.appendChild(option);
    });
    
    // Habilitar el selector de comunas
    comunaSelect.disabled = false;
  }
  
  function cargarCouriers(comunaId) {
    // Si tenemos el ID del producto, agregarlo temporalmente al carro
    if (productoIdTemp && !productoAgregadoTemp) {
      productoAgregadoTemp = true;
      
      WebAxios.sendPOST('/servicio/carro', {
        accion: 'agrega',
        id_producto: productoIdTemp,
        cantidad: 1
      }, null, true).then(respCarro => {
        consultarCouriersYLimpiar(comunaId);
      }).catch(error => {
        productoAgregadoTemp = false;
        mostrarErrorCouriers();
      });
    } else {
      consultarCouriersYLimpiar(comunaId);
    }
  }
  
  function consultarCouriersYLimpiar(comunaId) {
    const data = { idComuna: comunaId };
    
    WebAxios.sendGET('/servicio/courier', data, null, true).then(resp => {
      if (resp.isOK()) {
        const resultado = resp.data.resultado;
        
        // Verificar si hay resultados válidos
        if (resultado && Array.isArray(resultado) && resultado.length > 0) {
          couriersData = resultado;
          mostrarCouriers();
          
          // Eliminar el producto temporal después de mostrar los couriers
          if (productoAgregadoTemp && productoIdTemp) {
            setTimeout(() => {
              eliminarProductoTemporal();
            }, 500); // Pequeño delay para que el usuario vea los resultados
          }
        } else {
          mostrarErrorCouriers();
          // También eliminar el producto si no hay resultados
          if (productoAgregadoTemp && productoIdTemp) {
            eliminarProductoTemporal();
          }
        }
      } else {
        mostrarErrorCouriers();
        // También eliminar el producto si hay error
        if (productoAgregadoTemp && productoIdTemp) {
          eliminarProductoTemporal();
        }
      }
    }).catch(error => {
      mostrarErrorCouriers();
      // También eliminar el producto si hay error
      if (productoAgregadoTemp && productoIdTemp) {
        eliminarProductoTemporal();
      }
    });
  }
  
  function eliminarProductoTemporal() {
    if (!productoIdTemp) return;
    
    WebAxios.sendDELETE('/servicio/carro', { id_producto: productoIdTemp }, null, true).then(resp => {
      productoAgregadoTemp = false;
    }).catch(error => {
      productoAgregadoTemp = false;
    });
  }
  
  function mostrarCouriers() {
    // Buscar o crear contenedor de couriers
    let couriersContainer = document.getElementById('couriersResultado');
    
    if (!couriersContainer) {
      // Crear contenedor si no existe
      const content = document.getElementById('shippingEstimatorContent');
      couriersContainer = document.createElement('div');
      couriersContainer.id = 'couriersResultado';
      couriersContainer.className = 'couriers-resultado mt-3';
      content.appendChild(couriersContainer);
    }
    
    if (couriersData.length === 0) {
      couriersContainer.innerHTML = '<p class="text-muted text-center">No hay transportes disponibles para esta comuna</p>';
      return;
    }
    
    // Generar HTML de couriers
    let html = '<h6 class="couriers-title mb-3">Transportes disponibles:</h6>';
    html += '<div class="couriers-list">';
    
    couriersData.forEach(courier => {
      html += `
        <div class="courier-item">
          <div class="courier-logo">
            <img src="${courier.foto}" alt="${courier.transporte}">
          </div>
          <div class="courier-info">
            <div class="courier-name">${courier.transporte}</div>
            <div class="courier-fecha">${courier.fecha}</div>
          </div>
        </div>
      `;
    });
    
    html += '</div>';
    couriersContainer.innerHTML = html;
  }
  
  function limpiarCouriers() {
    const couriersContainer = document.getElementById('couriersResultado');
    if (couriersContainer) {
      couriersContainer.innerHTML = '';
    }
  }
  
  function mostrarErrorCouriers() {
    let couriersContainer = document.getElementById('couriersResultado');
    
    if (!couriersContainer) {
      const content = document.getElementById('shippingEstimatorContent');
      couriersContainer = document.createElement('div');
      couriersContainer.id = 'couriersResultado';
      couriersContainer.className = 'couriers-resultado mt-3';
      content.appendChild(couriersContainer);
    }
    
    couriersContainer.innerHTML = `
      <div class="alert alert-warning text-center mb-0" style="font-size: 13px; padding: 12px;">
        <i class="fas fa-exclamation-triangle me-2"></i>
        <strong>Atención:</strong> No se pudieron cargar las opciones de envío. Por favor, intenta nuevamente.
      </div>
    `;
  }
  
  // Ejecutar en páginas de producto
  if (window.location.pathname.includes('/producto/')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initShippingEstimator);
    } else {
      initShippingEstimator();
    }
  }
  
  // ============================================================================
  // Checkout: ordenar productos por precio (mayor a menor)
  // ============================================================================
  (function () {
    const parsePrice = (node) => {
      if (!node) return 0;
      const text = node.textContent || '';
      const cleaned = text.replace(/\./g, '').replace(/[^0-9]/g, '');
      const value = parseInt(cleaned, 10);
      return isNaN(value) ? 0 : value;
    };
  
    const structureCheckoutProducts = (list) => {
      if (!list) return list;
      const items = Array.from(list.querySelectorAll('li'));
  
      items.forEach((item) => {
        if (item.classList.contains('js-order-item-structured')) {
          return;
        }
  
        const qtyEl = item.querySelector('strong');
        const totalEl = item.querySelector('span');
        const nodes = Array.from(item.childNodes);
        const nameWrapper = document.createElement('div');
        nameWrapper.className = 'order-item-name';
  
        nodes.forEach((node) => {
          if (node === qtyEl || node === totalEl) return;
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === '') return;
          if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === 'x') return;
          nameWrapper.appendChild(node);
        });
  
        if (!nameWrapper.childNodes.length) {
          return;
        }
  
        const insertTarget = qtyEl || totalEl || null;
        if (insertTarget) {
          item.insertBefore(nameWrapper, insertTarget);
        } else {
          item.appendChild(nameWrapper);
        }
  
        if (qtyEl) {
          qtyEl.classList.add('order-item-qty');
          qtyEl.textContent = qtyEl.textContent.trim();
        }
  
        if (totalEl) {
          totalEl.classList.add('order-item-total');
        }
  
        item.classList.add('js-order-item-structured');
      });
  
      return list;
    };
  
    const sortCheckoutProducts = (listParam) => {
      const list = listParam || document.querySelector('.order-box .qty');
      if (!list) return;
  
      const items = Array.from(list.querySelectorAll('li'));
      if (items.length <= 1) return;
  
      const itemsWithPrice = items.map((item) => {
        const priceEl = item.querySelector('span.order-item-total, span');
        return {
          element: item,
          price: parsePrice(priceEl) || parsePrice(item),
        };
      });
  
      itemsWithPrice
        .sort((a, b) => b.price - a.price)
        .forEach(({ element }) => list.appendChild(element));
    };
  
    const initCheckoutList = () => {
      const list = structureCheckoutProducts(document.querySelector('.order-box .qty'));
      sortCheckoutProducts(list);
    };
  
    // Ejecutar inmediatamente y después de DOMContentLoaded
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initCheckoutList);
    } else {
      initCheckoutList();
    }
  
    // Observar cambios en el DOM para contenido cargado dinámicamente
    const observer = new MutationObserver((mutations) => {
      const list = document.querySelector('.order-box .qty');
      if (list && list.querySelectorAll('li').length > 0) {
        const structured = list.querySelector('.js-order-item-structured');
        if (!structured) {
          initCheckoutList();
        }
      }
    });
  
    // Observar el contenedor de checkout
    const checkoutContainer = document.querySelector('.checkout-page, .checkout-details');
    if (checkoutContainer) {
      observer.observe(checkoutContainer, {
        childList: true,
        subtree: true
      });
    }
  
    // También ejecutar después de un pequeño delay para contenido cargado por AJAX
    setTimeout(initCheckoutList, 500);
    setTimeout(initCheckoutList, 1500);
  })();
  
  /**
   * ============================================================================
   * CÁLCULO DINÁMICO DEL PORCENTAJE DE DESCUENTO
   * ============================================================================
   * Calcula automáticamente el porcentaje de descuento usando los atributos data-*
   * que el backend proporciona con los valores numéricos.
   */
  
  /**
   * Calcula y actualiza el badge de porcentaje de descuento
   */
  function actualizarPorcentajeDescuento() {
    const badgeElement = document.getElementById('discount-percentage-badge');
    
    if (!badgeElement) {
      return;
    }
    
    // Buscar precio normal en .price-normal dentro de .product-price-header
    const precioNormalElement = document.querySelector('.product-price-header .price-normal');
    // Buscar precio con descuento en .price-value-large dentro de .product-pricing
    const precioDescuentoElement = document.querySelector('.product-pricing .price-value-large');
    
    if (!precioNormalElement || !precioDescuentoElement) {
      badgeElement.style.display = 'none';
      return;
    }
    
    // Obtener el texto y limpiar formato (quitar "$", ".", espacios)
    const precioNormalTexto = precioNormalElement.textContent.trim();
    const precioDescuentoTexto = precioDescuentoElement.textContent.trim();
    
    // Parsear precios: quitar "$", "." y convertir a número
    const precioNormal = parseFloat(precioNormalTexto.replace(/[$.\s]/g, '')) || 0;
    const precioDescuento = parseFloat(precioDescuentoTexto.replace(/[$.\s]/g, '')) || 0;
    
    if (precioNormal <= 0 || precioDescuento <= 0) {
      badgeElement.style.display = 'none';
      return;
    }
    
    if (precioDescuento >= precioNormal) {
      badgeElement.style.display = 'none';
      return;
    }
    
    const diferencia = precioNormal - precioDescuento;
    const porcentaje = Math.round((diferencia / precioNormal) * 100);
    
    if (porcentaje > 0) {
      badgeElement.textContent = `${porcentaje}% DCTO.`;
      badgeElement.style.display = 'inline-block';
    } else {
      badgeElement.style.display = 'none';
    }
  }
  
  /**
   * Inicializa el sistema de porcentaje de descuento
   */
  function initPorcentajeDescuento() {
    actualizarPorcentajeDescuento();
    
    // Observar cambios en los elementos de precio
    const precioNormalElement = document.querySelector('.product-price-header .price-normal');
    const precioDescuentoElement = document.querySelector('.product-pricing .price-value-large');
    
    if (precioNormalElement && precioDescuentoElement) {
      const observer = new MutationObserver(() => {
        actualizarPorcentajeDescuento();
      });
      
      // Observar cambios en el texto de ambos elementos
      observer.observe(precioNormalElement, {
        childList: true,
        characterData: true,
        subtree: true
      });
      
      observer.observe(precioDescuentoElement, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
  }
  
  // Ejecutar el cálculo de porcentaje en páginas de producto
  if (window.location.pathname.includes('/producto/')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initPorcentajeDescuento);
    } else {
      initPorcentajeDescuento();
    }
  }
  
  /**
   * ============================================================================
   * COUNTDOWN TIMER PARA OFERTAS
   * ============================================================================
   * Contador regresivo moderno que muestra el tiempo restante de una oferta
   */
  
  let countdownInterval = null;
  let currentCountdownEndDate = null;
  const TEXT_NODE_TYPE = typeof Node !== 'undefined' && Node.TEXT_NODE ? Node.TEXT_NODE : 3;
  
  /**
   * Parsea una fecha en formato "YYYY-MM-DD HH:mm:ss" a objeto Date
   * @param {string} dateString - Fecha en formato string
   * @returns {Date|null} - Objeto Date o null si es inválido
   */
  function normalizeDateString(rawString) {
    if (!rawString) return '';
    return rawString.replace(/\s+/g, ' ').trim();
  }
  
  function parseOfferDate(dateString) {
    const normalized = normalizeDateString(dateString);
    if (!normalized) return null;
    
    // Reemplazar guiones por barras para mejor compatibilidad
    const date = new Date(normalized.replace(/-/g, '/'));
    
    // Verificar que sea una fecha válida
    return isNaN(date.getTime()) ? null : date;
  }
  
  /**
   * Calcula el tiempo restante hasta la fecha objetivo
   * @param {Date} endDate - Fecha de término
   * @returns {Object} - Objeto con días, horas, minutos, segundos y estado expirado
   */
  function calculateTimeRemaining(endDate) {
    const now = new Date();
    const difference = endDate - now;
    
    if (difference <= 0) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        expired: true
      };
    }
    
    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((difference % (1000 * 60)) / 1000),
      expired: false
    };
  }
  
  /**
   * Formatea un número para mostrar siempre 2 dígitos
   * @param {number} num - Número a formatear
   * @returns {string} - Número formateado con 2 dígitos
   */
  function formatTimeValue(num) {
    return num.toString().padStart(2, '0');
  }
  
  /**
   * Actualiza los valores del countdown en la interfaz
   * @param {Object} timeRemaining - Objeto con el tiempo restante
   */
  function updateCountdownDisplay(timeRemaining) {
    const daysElement = document.getElementById('days-value');
    const hoursElement = document.getElementById('hours-value');
    const minutesElement = document.getElementById('minutes-value');
    const secondsElement = document.getElementById('seconds-value');
    const container = document.querySelector('.offer-countdown-container');
    
    if (!daysElement || !hoursElement || !minutesElement || !secondsElement) {
      return;
    }
    
    if (timeRemaining.expired) {
      // Mostrar ceros cuando expire
      daysElement.textContent = '00';
      hoursElement.textContent = '00';
      minutesElement.textContent = '00';
      secondsElement.textContent = '00';
      
      // Cambiar el estilo y mensaje
      if (container) {
        container.classList.add('expired');
        const titleElement = container.querySelector('.countdown-title');
        if (titleElement) {
          titleElement.textContent = '¡Oferta Finalizada!';
        }
      }
      
      // Detener el intervalo
      if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
    } else {
      // Actualizar los valores
      daysElement.textContent = formatTimeValue(timeRemaining.days);
      hoursElement.textContent = formatTimeValue(timeRemaining.hours);
      minutesElement.textContent = formatTimeValue(timeRemaining.minutes);
      secondsElement.textContent = formatTimeValue(timeRemaining.seconds);
    }
  }
  
  /**
   * Inicia el countdown con la fecha especificada
   * @param {string} endDateString - Fecha de término en formato "YYYY-MM-DD HH:mm:ss"
   */
  function startCountdown(endDateString) {
    const endDate = parseOfferDate(endDateString);
    
    if (!endDate) {
      return;
    }
  
    currentCountdownEndDate = normalizeDateString(endDateString);
  
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  
    const container = document.querySelector('.offer-countdown-container');
    if (container) {
      container.classList.remove('expired');
      const titleElement = container.querySelector('.countdown-title');
      if (titleElement) {
        titleElement.textContent = '¡Oferta por Tiempo Limitado!';
      }
    }
    
    // Actualizar inmediatamente
    const initialTime = calculateTimeRemaining(endDate);
    updateCountdownDisplay(initialTime);
    
    // Si ya expiró, no iniciar el intervalo
    if (initialTime.expired) {
      return;
    }
    
    // Actualizar cada segundo
    countdownInterval = setInterval(() => {
      const timeRemaining = calculateTimeRemaining(endDate);
      updateCountdownDisplay(timeRemaining);
    }, 1000);
  }
  
  /**
   * Obtiene la fecha de término desde el atributo data-end-date del container
   * @returns {string|null} - Fecha de término o null
   */
  function getOfferEndDate() {
    const container = document.querySelector('.offer-countdown-container');
    
    if (!container) {
      return null;
    }
    
    const endDateAttr = normalizeDateString(container.getAttribute('data-end-date'));
    if (endDateAttr && endDateAttr !== '0') {
      return endDateAttr;
    }
  
    const inlineTextNode = Array.from(container.childNodes).find(node => node.nodeType === TEXT_NODE_TYPE && normalizeDateString(node.textContent || node.nodeValue));
    if (inlineTextNode) {
      const inlineText = normalizeDateString(inlineTextNode.textContent || inlineTextNode.nodeValue);
      if (inlineText) {
        inlineTextNode.textContent = '';
        container.setAttribute('data-offer-date', inlineText);
        return inlineText;
      }
    }
  
    const dateElement = container.querySelector('[data-component-inplace="PRODUCTO.hasta"]');
    if (dateElement) {
      const fromAttribute = normalizeDateString(dateElement.getAttribute('data-value'));
      if (fromAttribute) {
        return fromAttribute;
      }
  
      const text = normalizeDateString(dateElement.textContent || dateElement.innerText);
      if (text) {
        return text;
      }
    }
    
    const fallbackText = normalizeDateString(container.getAttribute('data-offer-date') || '');
    if (fallbackText) {
      return fallbackText;
    }
    
    return null;
  }
  
  /**
   * Inicializa el countdown en la página
   */
  function initOfferCountdown() {
    const container = document.querySelector('.offer-countdown-container');
  
    if (!container) {
      return;
    }
  
    const tryStartCountdown = () => {
      const endDate = getOfferEndDate();
      if (endDate && endDate !== currentCountdownEndDate) {
        startCountdown(endDate);
      }
    };
  
    tryStartCountdown();
  
    const dateElement = container.querySelector('[data-component-inplace="PRODUCTO.hasta"]');
    if (dateElement) {
      const dateObserver = new MutationObserver(() => {
        tryStartCountdown();
      });
  
      dateObserver.observe(dateElement, {
        childList: true,
        characterData: true,
        subtree: true
      });
    }
  
    const attributeObserver = new MutationObserver(mutations => {
      if (mutations.some(mutation => mutation.attributeName === 'data-end-date')) {
        tryStartCountdown();
      }
    });
  
    attributeObserver.observe(container, { attributes: true, attributeFilter: ['data-end-date'] });
  
    const containerObserver = new MutationObserver(() => {
      tryStartCountdown();
    });
  
    containerObserver.observe(container, { childList: true, subtree: true });
  }
  
  // Ejecutar el countdown en páginas de producto
  if (window.location.pathname.includes('/producto/')) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initOfferCountdown);
    } else {
      initOfferCountdown();
    }
  }
  
  // Limpiar el intervalo cuando se abandona la página
  window.addEventListener('beforeunload', () => {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  });