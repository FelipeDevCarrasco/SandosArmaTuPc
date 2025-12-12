/**
 * Arma Tu PC - Gestión de productos por categoría
 * @param {string} idFamilia - ID de la familia de productos
 * @param {object} parametrosAdicionales - Parámetros adicionales según la categoría
 * @param {string} page - Número de página (default: "1")
 * @param {string} categoria - Nombre de la categoría
 */

// Configuración de categorías con sus idFamilia
const CATEGORIAS = {
  procesador: { idFamilia: "6" },
  "placa-madre": { idFamilia: "9" },
  "memoria-ram": { idFamilia: "182" },
  "almacenamiento": { idFamilia: "18" },
  gabinete: { idFamilia: "38" },
  "tarjeta-grafica": { idFamilia: "14" },
  "fuente-poder": { idFamilia: "34" },
  "ventilacion": { idFamilia: "26" },
  "refrigeracion-liquida": { idFamilia: "26" }
};

// Colección de especificaciones técnicas de gabinetes por SKU
// El índice (key) es el SKU/código/partno/id_producto del gabinete
// Buscar por codigo, partno o id_producto del producto
const ESPECIFICACIONES_GABINETES = {
  // ASUS A31 Case (SKU 30982)
  "30982": {
    // Campos legacy que ya usa el modal (se dejan vacíos si no aplican)
    maxHdd: 2,
    maxSsd: 2,
    soporteFuente: undefined,
    maxFans: undefined,
    maxGpu: undefined,
    maxWc: undefined,
    bahiasSata: 2,
    // Detalles extendidos para mostrar en el modal
    detalles: [
      { seccion: 'Características', titulo: 'Modelo', valor: 'ASUS A31 Case' },
      { seccion: 'Características', titulo: 'Tamaño del gabinete', valor: 'Torre mediana' },
      { seccion: 'Compatibilidad', titulo: 'Soporte de placa madre', valor: ['ATX', 'Micro ATX', 'Mini ITX', 'Compatible con placas BTF'] },
      { seccion: 'Bahías y slots', titulo: 'Bahías de unidades', valor: '2 x bahías combinadas de 2,5"/3,5"' },
      { seccion: 'Bahías y slots', titulo: 'Slots de expansión', valor: '7' },
      { seccion: 'Puertos frontales', titulo: 'Front I/O', valor: ['1 x auricular/micrófono', '2 x USB 3.2 Gen 1', '1 x USB 3.2 Gen 2x2 Type C'] },
      { seccion: 'Construcción', titulo: 'Vidrio templado', valor: ['Panel frontal', 'Lateral izquierdo'] },
      { seccion: 'Refrigeración líquida', titulo: 'Soporte radiadores (superior)', valor: ['120 mm', '140 mm', '240 mm', '280 mm', '360 mm'] },
      { seccion: 'Refrigeración líquida', titulo: 'Soporte radiadores (trasero)', valor: ['120 mm'] },
      { seccion: 'Ventilación', titulo: 'Soporte ventiladores (superior)', valor: ['3 x 120 mm', '2 x 140 mm'] },
      { seccion: 'Ventilación', titulo: 'Soporte ventiladores (trasero)', valor: ['1 x 120 mm', '1 x 140 mm'] },
      { seccion: 'Compatibilidad', titulo: 'Altura máx. disipador CPU', valor: '165 mm' },
      { seccion: 'Compatibilidad', titulo: 'Largo máx. GPU', valor: '380 mm' },
      { seccion: 'Compatibilidad', titulo: 'Largo máx. PSU', valor: '200 mm' },
      { seccion: 'Mantenimiento', titulo: 'Filtros de polvo removibles', valor: ['Parte superior', 'Parte inferior'] },
      { seccion: 'Cableado y dimensiones', titulo: 'Espacio para gestión de cables', valor: '34 mm' },
      { seccion: 'Cableado y dimensiones', titulo: 'Dimensiones', valor: '238 x 511 x 435 mm' },
      { seccion: 'Cableado y dimensiones', titulo: 'Peso', valor: '8.2 kg' },
      { seccion: 'Compatibilidad', titulo: 'Compatible con placa BTF', valor: 'Sí' }
    ]
  }
};

// Propósitos del PC y mensajes de ayuda previos a la elección de plataforma
const PROPOSITOS_PC = {
  gaming: {
    titulo: '🎮 Gaming (juegos)',
    cuerpo: `
➡️ Prioridad principal: Alto rendimiento en pocos núcleos fuertes y alta frecuencia<br><br>
Intel suele destacar en FPS y juegos competitivos debido a sus frecuencias más altas por núcleo y mejor IPC.<br>
AMD también rinde muy bien y compite de tú a tú, especialmente en títulos optimizados para múltiples núcleos.<br><br>
💡 Tip de elección:<br>
Si juegas 🎯 títulos competitivos (Fortnite / CS2 / Valorant) — mira CPUs con alta frecuencia y buen rendimiento por núcleo.
`
  },
  productivo: {
    titulo: '💻 Trabajo profesional / productivo',
    cuerpo: `
➡️ Prioridad principal: Más núcleos y buen rendimiento multihilo<br><br>
AMD Ryzen (serie 5000 / 7000 / 8000) destaca en multitarea y creación de contenido por más hilos eficientes.<br>
Intel (serie Core i) también muy competitivo, especialmente en tareas híbridas.<br><br>
💡 Tip de elección:<br>
Si haces edición de video 📹, 3D 🖥️ o compilación de software ⚙️ — prioriza más núcleos y buen rendimiento multihilo.
`
  },
  general: {
    titulo: '🧑‍💻 Uso general / ofimática / navegación',
    cuerpo: `
➡️ Prioridad principal: Equilibrio precio-rendimiento<br><br>
Aquí ambos (Intel y AMD) funcionan perfectamente.<br>
AMD Ryzen 3 o Intel Core i3/i5 de generaciones recientes cubren casi todo sin cuello de botella.<br><br>
💡 Tip de elección:<br>
Para uso cotidiano, no pagues de más: un CPU de gama media de reciente generación da experiencia fluida.
`
  }
};

let propositoSeleccionado = null;

function mostrarModalProposito(key) {
  const info = PROPOSITOS_PC[key];
  if (!info) return;
  
  let modal = document.getElementById('propositoInfoModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'propositoInfoModal';
    modal.className = 'modal fade';
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(modal);
  }
  
  modal.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content" style="border-radius: 12px;">
        <div class="modal-header" style="border-bottom: 1px solid #dee2e6; background: linear-gradient(135deg, #dc2545 0%, #b91c2c 100%); color: white;">
          <h5 class="modal-title" style="font-weight: bold;">${info.titulo}</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" style="line-height: 1.5; color: #333; font-size: 0.95rem;">
          ${info.cuerpo}
        </div>
        <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
          <button type="button" class="btn btn-primary" style="background: #dc2545; border: none;" data-bs-dismiss="modal" onclick="irAPlataforma()">Ir a plataforma</button>
        </div>
      </div>
    </div>
  `;
  
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
}

// Calcular y actualizar capacidad de almacenamiento disponible (SATA / M.2)
function recalcularCapacidadAlmacenamiento() {
  const cap = estado.capacidadAlmacenamiento;
  // Calcular SATA disponible (intersección placa vs gabinete si ambos existen)
  const sataFromPlaca = cap.placaSata;
  const sataFromGabinete = cap.gabineteSata;
  let sataDisponible = null;
  if (sataFromPlaca !== null && sataFromPlaca !== undefined && sataFromGabinete !== null && sataFromGabinete !== undefined) {
    sataDisponible = Math.min(sataFromPlaca, sataFromGabinete);
  } else if (sataFromPlaca !== null && sataFromPlaca !== undefined) {
    sataDisponible = sataFromPlaca;
  } else if (sataFromGabinete !== null && sataFromGabinete !== undefined) {
    sataDisponible = sataFromGabinete;
  }

  // M.2 depende solo de la placa (la mayoría de los gabinetes no limitan M.2)
  const m2Disponible = cap.placaM2 !== null && cap.placaM2 !== undefined ? cap.placaM2 : null;

  cap.disponiblesSata = sataDisponible;
  cap.disponiblesM2 = m2Disponible;

  const total = (sataDisponible || 0) + (m2Disponible || 0);
  cap.totalDisponibles = total > 0 ? total : null;
}

// Mostrar resumen de compatibilidad antes de pasar a almacenamiento
function mostrarModalCompatibilidadAlmacenamiento(nombreGabinete, nombrePlaca) {
  const cap = estado.capacidadAlmacenamiento;
  const sataTxt = cap.disponiblesSata !== null && cap.disponiblesSata !== undefined
    ? `${cap.disponiblesSata} bahía(s) SATA disponibles`
    : 'SATA: info no disponible';
  const m2Txt = cap.disponiblesM2 !== null && cap.disponiblesM2 !== undefined
    ? `${cap.disponiblesM2} slot(s) M.2 disponibles`
    : 'M.2: info no disponible';

  let modal = document.getElementById('almacenamientoCompatModal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'almacenamientoCompatModal';
    modal.className = 'modal fade';
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(modal);
  }

  modal.innerHTML = `
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content" style="border-radius: 12px;">
        <div class="modal-header" style="border-bottom: 1px solid #dee2e6; background: linear-gradient(135deg, #dc2545 0%, #b91c2c 100%); color: white;">
          <h5 class="modal-title" style="font-weight: bold;">Compatibilidad de almacenamiento</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" style="line-height: 1.5; color: #333; font-size: 0.95rem;">
          <p style="margin-bottom: 0.75rem;">Debido a que elegiste el gabinete <strong>${nombreGabinete || 'N/D'}</strong> y la placa madre <strong>${nombrePlaca || 'N/D'}</strong>, puedes elegir:</p>
          <ul style="margin-bottom: 0; padding-left: 1.1rem;">
            <li>${sataTxt}</li>
            <li>${m2Txt}</li>
          </ul>
        </div>
        <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
          <button type="button" class="btn btn-primary" style="background: #dc2545; border: none;" data-bs-dismiss="modal">Entendido</button>
        </div>
      </div>
    </div>
  `;

  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
}

function seleccionarProposito(key) {
  propositoSeleccionado = key;
  mostrarModalProposito(key);
}

function irAPlataforma() {
  const purposeSection = document.getElementById('purpose-section');
  const platformSection = document.getElementById('platform-section');
  if (purposeSection) purposeSection.style.display = 'none';
  if (platformSection) platformSection.style.display = 'block';
}

// Estado global
const estado = {
  tipoPlataforma: null,
  categoriaActual: null,
  paginaActual: 1,
  itemsPorPagina: 12,
  parametrosActuales: {},
  productosSeleccionados: {},
  socketProcesador: null,
  cantidadModulosRAM: null,
  tipoMemoriaRAM: null,
  cantidadAlmacenamientos: 0, // Contador de almacenamientos agregados
  capacidadAlmacenamiento: {
    placaSata: null,
    placaM2: null,
    gabineteSata: null,
    disponiblesSata: null,
    disponiblesM2: null,
    totalDisponibles: null
  },
  categoriasCompletadas: [], // Array de categorías completadas
  categoriasOmitidas: [] // Array de categorías omitidas (sin producto seleccionado)
};

// Orden de desbloqueo de categorías
const ORDEN_CATEGORIAS = [
  'procesador',
  'placa-madre',
  'memoria-ram', // Las RAM dinámicas se manejan por separado
  'gabinete',
  'almacenamiento', // Los almacenamientos dinámicos se manejan por separado
  'tarjeta-grafica',
  'fuente-poder',
  'ventilacion',
  'ensamblado'
];

function renderizarProductos(productos) {
  const productsGrid = document.getElementById('products-grid');
  if (!productsGrid) return;  

  productsGrid.innerHTML = '';

  if (!productos || productos.length === 0) {
    productsGrid.innerHTML = '<div class="col-12"><p class="text-center">No se encontraron productos</p></div>';
    return;
  }

  productos.forEach(producto => {
    const cardHTML = `
      <div class="col-6 col-md-4 col-lg-3">
        <div class="card h-100" style="border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
          <div class="position-relative" style="height: 200px; background: #f8f9fa; display: flex; align-items: center; justify-content: center; padding: 1rem;">
            <img src="https://sandos.cl/${producto.foto || producto.fotoMini || '/fotos/nodisponible.png'}" 
                 alt="${producto.nombre}" 
                 class="img-fluid" 
                 style="max-height: 100%; object-fit: contain;">
          </div>
          <div class="card-body d-flex flex-column" style="padding: 1rem;">
            <h6 class="card-title mb-2" style="font-size: 0.9rem; font-weight: 500; color: #333; min-height: 40px;">
              ${producto.nombre}
            </h6>
            <div class="mt-auto">
              <div class="mb-2">
                <span style="font-size: 1.2rem; font-weight: bold; color: #dc2545;">
                  ${producto.precioFmt || producto.precio || 'N/A'}
                </span>
              </div>
              <button class="btn btn-danger w-100 btn-add-product" 
                      data-producto-id="${producto.id_producto}"
                      style="font-size: 0.85rem; padding: 0.5rem;">
                AÑADIR
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    productsGrid.insertAdjacentHTML('beforeend', cardHTML);
  });

  // Event listeners para botones AÑADIR
  productsGrid.querySelectorAll('.btn-add-product').forEach(btn => {
    btn.addEventListener('click', function() {
      const productoId = this.getAttribute('data-producto-id');
      const producto = productos.find(p => p.id_producto == productoId);
      if (producto) {
        agregarProductoAlResumen(producto);
      }
    });
  });
}

function extraerSocketProcesador(nombre) {
  const partes = nombre.split(',');
  return partes[2] ? partes[2].trim() : null;
}

function extraerInfoRAMPlacaMadre(nombre) {
  const partes = nombre.split(',');
  const ramInfo = partes[2] ? partes[2].trim() : null; // "4x DDR4"
  
  if (!ramInfo) return null;
  
  const match = ramInfo.match(/(\d+)x\s*(DDR\d+)/i);
  if (match) {
    return {
      cantidad: parseInt(match[1]), // 4
      tipo: match[2].toUpperCase() // DDR4
    };
  }
  return null;
}

function extraerInfoCompletaPlacaMadre(nombre) {
  const partes = nombre.split(',');
  
  // Extraer nombre (marca + modelo) - primera parte antes de la primera coma
  const nombreCompleto = partes[0] ? partes[0].trim() : nombre;
  
  // Socket - segunda parte
  const socket = partes[1] ? partes[1].trim() : null;
  
  // RAM - tercera parte "4x DDR4"
  const ramInfo = partes[2] ? partes[2].trim() : null;
  let ramCantidad = null;
  let ramTipo = null;
  if (ramInfo) {
    const ramMatch = ramInfo.match(/(\d+)x\s*(DDR\d+)/i);
    if (ramMatch) {
      ramCantidad = parseInt(ramMatch[1]);
      ramTipo = ramMatch[2].toUpperCase();
    }
  }
  
  // M.2 - cuarta parte "1x M.2"
  let m2Cantidad = null;
  const m2Info = partes[3] ? partes[3].trim() : null;
  if (m2Info) {
    const m2Match = m2Info.match(/(\d+)x\s*M\.?2/i);
    if (m2Match) {
      m2Cantidad = parseInt(m2Match[1]);
    }
  }
  
  // SATA - quinta parte "4x Sata3" o "4x SATA3"
  let sataCantidad = null;
  const sataInfo = partes[4] ? partes[4].trim() : null;
  if (sataInfo) {
    const sataMatch = sataInfo.match(/(\d+)x\s*Sata\s*3/i);
    if (sataMatch) {
      sataCantidad = parseInt(sataMatch[1]);
    }
  }
  
  // PCIe - buscar "PCI E X.X" o "PCIe X.X" en las partes restantes
  let pcieVersion = null;
  for (let i = 5; i < partes.length; i++) {
    const parte = partes[i].trim();
    const pcieMatch = parte.match(/PCI\s*E\s*(\d+\.?\d*)/i);
    if (pcieMatch) {
      pcieVersion = pcieMatch[1];
      break;
    }
  }
  
  // Puertos de video (CONEXIONES VIDEO) - buscar después de PCIe (parte 6 típicamente)
  let puertosVideo = null;
  // Buscar en las partes después de PCIe
  for (let i = 5; i < partes.length; i++) {
    const parte = partes[i].trim();
    // Buscar VGA, HDMI, DP, DVI, DisplayPort, etc. (no debe ser PCIe ni formato de placa)
    if (!parte.match(/PCI\s*E/i) && 
        !parte.match(/(ATX|Micro\s*ATX|Mini\s*ITX|E-ATX|XL-ATX)/i) &&
        parte.match(/(VGA|HDMI|DP|DVI|DisplayPort)/i)) {
      puertosVideo = parte;
      break;
    }
  }
  
  // Formato de placa (FORMATO TAMAÑO PLACA) - última parte típicamente
  let formatoPlaca = null;
  // Buscar en las últimas partes formatos comunes
  for (let i = partes.length - 1; i >= 5; i--) {
    const parte = partes[i].trim();
    const formatoMatch = parte.match(/(ATX|Micro\s*ATX|Mini\s*ITX|E-ATX|XL-ATX)/i);
    if (formatoMatch) {
      formatoPlaca = parte;
      break;
    }
  }
  
  return {
    nombre: nombreCompleto,
    socket: socket,
    ram: {
      cantidad: ramCantidad,
      tipo: ramTipo,
      texto: ramCantidad && ramTipo ? `${ramCantidad}x ${ramTipo}` : null
    },
    m2: m2Cantidad ? `${m2Cantidad}x M.2` : null,
    m2Cantidad: m2Cantidad,
    sata: sataCantidad ? `${sataCantidad}x SATA3` : null,
    sataCantidad: sataCantidad,
    pcie: pcieVersion ? `PCIe ${pcieVersion}` : null,
    puertosVideo: puertosVideo,
    formatoPlaca: formatoPlaca
  };
}

// Función para mostrar modal informativo de placa madre
function mostrarModalInfoPlacaMadre(info, producto) {
  // Crear o actualizar el modal
  let modal = document.getElementById('placaMadreInfoModal');
  
  if (!modal) {
    // Crear el modal si no existe
    modal = document.createElement('div');
    modal.id = 'placaMadreInfoModal';
    modal.className = 'modal fade';
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('aria-labelledby', 'placaMadreInfoModalLabel');
    modal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(modal);
  }
  
  // Construir el contenido del modal
  const modalHTML = `
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content" style="border-radius: 10px;">
        <div class="modal-header" style="border-bottom: 1px solid #dee2e6; background: linear-gradient(135deg, #dc2545 0%, #b91c2c 100%); color: white;">
          <h5 class="modal-title" id="placaMadreInfoModalLabel" style="font-weight: bold; font-size: 1.3rem;">
            <i class="bi bi-motherboard me-2"></i>Placa Madre Seleccionada
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" style="padding: 2rem;">
          <div class="mb-4">
            <h4 style="color: #dc2545; font-weight: bold; margin-bottom: 1.5rem;">${info.nombre || producto.nombre}</h4>
            <div class="row g-3">
              ${info.ram.texto ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #28a745;">
                  <i class="bi bi-memory" style="font-size: 2rem; color: #28a745; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Módulos de RAM</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.ram.texto}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.m2 ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #007bff;">
                  <i class="bi bi-hdd" style="font-size: 2rem; color: #007bff; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Puertos M.2</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.m2}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.pcie ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #ffc107;">
                  <i class="bi bi-gpu-card" style="font-size: 2rem; color: #ffc107; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Versión PCIe</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.pcie}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.sata ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #17a2b8;">
                  <i class="bi bi-hdd-stack" style="font-size: 2rem; color: #17a2b8; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Puertos SATA</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.sata}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.socket ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #6c757d;">
                  <i class="bi bi-cpu" style="font-size: 2rem; color: #6c757d; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Socket</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.socket}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.puertosVideo ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #9c27b0;">
                  <i class="bi bi-display" style="font-size: 2rem; color: #9c27b0; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Puertos de Video</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.puertosVideo}</div>
                  </div>
                </div>
              </div>
              ` : ''}
              ${info.formatoPlaca ? `
              <div class="col-md-6">
                <div class="d-flex align-items-center p-3" style="background: #f8f9fa; border-radius: 8px; border-left: 4px solid #e91e63;">
                  <i class="bi bi-square" style="font-size: 2rem; color: #e91e63; margin-right: 1rem;"></i>
                  <div>
                    <div style="font-weight: bold; color: #333;">Formato Placa</div>
                    <div style="color: #666; font-size: 0.9rem;">${info.formatoPlaca}</div>
                  </div>
                </div>
              </div>
              ` : ''}
            </div>
          </div>
          <div class="alert alert-info" style="background: #e7f3ff; border-left: 4px solid #007bff; border-radius: 8px;">
            <i class="bi bi-info-circle me-2"></i>
            <strong>¡Importante!</strong> Esta información te ayudará a elegir componentes compatibles. Las memorias RAM deben ser del tipo ${info.ram.tipo || 'especificado'} y respetar la cantidad de módulos disponibles.
          </div>
        </div>
        <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
          <button type="button" class="btn btn-primary" data-bs-dismiss="modal" style="background: #dc2545; border: none;">
            <i class="bi bi-check-circle me-2"></i>ENTENDIDO
          </button>
        </div>
      </div>
    </div>
  `;
  
  modal.innerHTML = modalHTML;
  
  // Mostrar el modal usando Bootstrap
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
}

// Función para buscar especificaciones de gabinete por SKU
function obtenerEspecificacionesGabinete(sku) {
  if (!sku) return null;
  
  // Buscar en la colección de especificaciones
  const especificaciones = ESPECIFICACIONES_GABINETES[sku] || ESPECIFICACIONES_GABINETES[sku.toString()];
  return especificaciones || null;
}

// Función para mostrar modal informativo de gabinete
function mostrarModalInfoGabinete(especificaciones, producto) {
  if (!especificaciones) return; // Si no hay especificaciones, no mostrar modal
  
  // Preparar renderizado de características extendidas agrupadas por sección
  const detallesExtras = Array.isArray(especificaciones.detalles) ? especificaciones.detalles : [];
  const paletaColores = ['#dc2545', '#0d6efd', '#198754', '#fd7e14', '#6f42c1', '#20c997'];
  const detallesAgrupados = detallesExtras.reduce((acc, detalle) => {
    const seccion = detalle.seccion || 'Características';
    if (!acc[seccion]) acc[seccion] = [];
    acc[seccion].push(detalle);
    return acc;
  }, {});
  
  const detallesExtrasHTML = Object.entries(detallesAgrupados).map(([seccion, items]) => `
    <div class="mt-4">
      <h5 style="color: #343a40; font-weight: bold; margin-bottom: 1rem;">${seccion}</h5>
      <div class="row g-3">
        ${items.map((detalle, idx) => {
          const color = paletaColores[idx % paletaColores.length];
          const valor = Array.isArray(detalle.valor) ? detalle.valor.join('<br>') : detalle.valor;
          return `
            <div class="col-md-6">
              <div class="p-3 h-100" style="background: #fdfdfd; border-radius: 10px; border-left: 5px solid ${color}; box-shadow: 0 2px 6px rgba(0,0,0,0.06);">
                <div style="font-weight: bold; color: #222;">${detalle.titulo}</div>
                <div style="color: #4f4f4f; font-size: 0.9rem; line-height: 1.3;">${valor || 'N/A'}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `).join('');
  
  // Crear o actualizar el modal
  let modal = document.getElementById('gabineteInfoModal');
  
  if (!modal) {
    // Crear el modal si no existe
    modal = document.createElement('div');
    modal.id = 'gabineteInfoModal';
    modal.className = 'modal fade';
    modal.setAttribute('tabindex', '-1');
    modal.setAttribute('aria-labelledby', 'gabineteInfoModalLabel');
    modal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(modal);
  }
  
  // Construir el contenido del modal
  const imagenGabinete = producto.foto || producto.fotoMini || '/fotos/nodisponible.png';
  const urlImagenGabinete = `https://sandos.cl/${imagenGabinete}`;
  
  const modalHTML = `
    <div class="modal-dialog modal-dialog-centered modal-lg">
      <div class="modal-content" style="border-radius: 10px;">
        <div class="modal-header" style="border-bottom: 1px solid #dee2e6; background: linear-gradient(135deg, #dc2545 0%, #b91c2c 100%); color: white;">
          <h5 class="modal-title" id="gabineteInfoModalLabel" style="font-weight: bold; font-size: 1.3rem;">
            <i class="bi bi-pc-display me-2"></i>Gabinete Seleccionado
          </h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body" style="padding: 2rem;">
          <div class="mb-4 d-flex align-items-center gap-3">
            <div style="width: 140px; height: 140px; border-radius: 12px; background: #f7f7f7; display: flex; align-items: center; justify-content: center; border: 1px solid #eee; overflow: hidden;">
              <img src="${urlImagenGabinete}" alt="${producto.nombre}" style="max-width: 100%; max-height: 100%; object-fit: contain;">
            </div>
            <div class="flex-grow-1">
              <h4 style="color: #dc2545; font-weight: bold; margin-bottom: 0.5rem;">${producto.nombre}</h4>
              <div style="color: #666; font-size: 0.95rem;">SKU: ${producto.codigo || producto.partno || producto.id_producto || 'N/D'}</div>
            </div>
          </div>
          ${detallesExtrasHTML}
        </div>
        <div class="modal-footer" style="border-top: 1px solid #dee2e6;">
          <button type="button" class="btn btn-primary" data-bs-dismiss="modal" style="background: #dc2545; border: none;">
            <i class="bi bi-check-circle me-2"></i>ENTENDIDO
          </button>
        </div>
      </div>
    </div>
  `;
  
  modal.innerHTML = modalHTML;
  
  // Mostrar el modal usando Bootstrap
  const bsModal = new bootstrap.Modal(modal);
  bsModal.show();
}

// Función para actualizar el estado visual de los items del sidebar
function actualizarEstadoCategorias() {
  // Determinar qué categorías están desbloqueadas
  const categoriasDesbloqueadas = [];
  
  // Procesador siempre disponible después de seleccionar plataformax
  if (estado.tipoPlataforma) {
    categoriasDesbloqueadas.push('procesador');
  }
  
  // Placa madre se desbloquea cuando hay procesador seleccionado
  if (estado.productosSeleccionados['procesador']) {
    categoriasDesbloqueadas.push('placa-madre');
  }
  
  // Memoria RAM se desbloquea cuando hay placa madre seleccionada
  if (estado.productosSeleccionados['placa-madre']) {
    categoriasDesbloqueadas.push('memoria-ram');
  }
  
  // Gabinete se desbloquea cuando hay al menos una memoria RAM seleccionada
  // Verificar si hay alguna memoria RAM seleccionada
  const hayMemoriaRAM = Object.keys(estado.productosSeleccionados).some(key => key.startsWith('memoria-ram-'));
  if (hayMemoriaRAM) {
    categoriasDesbloqueadas.push('gabinete');
  }
  
  // Almacenamiento se desbloquea cuando hay gabinete seleccionado
  if (estado.productosSeleccionados['gabinete']) {
    categoriasDesbloqueadas.push('almacenamiento');
  }
  
  // Otras categorías se desbloquean después de procesador
  if (estado.productosSeleccionados['procesador']) {
    categoriasDesbloqueadas.push('tarjeta-grafica', 'fuente-poder', 'ventilacion', 'ensamblado');
  }
  
  // Actualizar items estáticos del sidebar
  ORDEN_CATEGORIAS.forEach(categoria => {
    const item = document.getElementById(`${categoria}-item`);
    if (!item) return;
    
    const estaCompletada = estado.categoriasCompletadas.includes(categoria);
    const estaDesbloqueada = categoriasDesbloqueadas.includes(categoria);
    const esActiva = estado.categoriaActual === categoria;
    
    // Actualizar icono del lado derecho
    const iconoDerecho = item.querySelector('.bi-chevron-right, .bi-check-circle-fill, .bi-lock-fill');
    if (iconoDerecho) {
      iconoDerecho.remove();
    }
    
    let nuevoIcono = '';
    if (estaCompletada) {
      nuevoIcono = '<i class="bi bi-check-circle-fill" style="color: #28a745; font-size: 1.2rem;"></i>';
    } else if (!estaDesbloqueada) {
      nuevoIcono = '<i class="bi bi-lock-fill" style="color: #6c757d; font-size: 1rem;"></i>';
    } else {
      nuevoIcono = '<i class="bi bi-chevron-right" style="color: #6c757d; font-size: 1rem;"></i>';
    }
    item.insertAdjacentHTML('beforeend', nuevoIcono);
    
    // Actualizar estilos según estado
    if (!estaDesbloqueada) {
      item.style.opacity = '0.5';
      item.style.cursor = 'not-allowed';
      item.style.pointerEvents = 'none';
    } else {
      item.style.opacity = '1';
      item.style.cursor = 'pointer';
      item.style.pointerEvents = 'auto';
    }
    
    // Resaltar si está activa
    if (esActiva && !estaCompletada) {
      item.style.background = '#fff5f5';
      item.style.border = '2px solid #dc2545';
    } else {
      item.style.background = '#ffffff';
      item.style.border = 'none';
    }
  });
  
  // Actualizar memorias RAM dinámicas
  if (estado.cantidadModulosRAM) {
    for (let i = 1; i <= estado.cantidadModulosRAM; i++) {
      const ramItem = document.getElementById(`memoria-ram-${i}-item`);
      if (!ramItem) continue;
      
      const estaCompletada = estado.categoriasCompletadas.includes(`memoria-ram-${i}`);
      const estaOmitida = estado.categoriasOmitidas.includes(`memoria-ram-${i}`);
      const tieneProducto = estado.productosSeleccionados[`memoria-ram-${i}`] !== undefined;
      const esActiva = estado.categoriaActual === `memoria-ram-${i}`;
      
      // Determinar si está desbloqueada (todas las RAM se desbloquean cuando hay placa madre)
      const estaDesbloqueada = estado.productosSeleccionados['placa-madre'] !== undefined;
      
      // Actualizar icono - remover todos los posibles iconos
      const iconoDerecho = ramItem.querySelector('.bi-chevron-right, .bi-check-circle-fill, .bi-lock-fill, .bi-x-circle-fill, .bi-skip-forward-circle-fill');
      if (iconoDerecho) {
        iconoDerecho.remove();
      }
      
      let nuevoIcono = '';
      if (estaOmitida) {
        // Si fue omitida, mostrar icono de skip/omitir
        nuevoIcono = '<i class="bi bi-skip-forward-circle-fill" style="color: #ffc107; font-size: 1.2rem;" title="Slot omitido"></i>';
      } else if (estaCompletada && tieneProducto) {
        // Si está completada con producto, mostrar check verde
        nuevoIcono = '<i class="bi bi-check-circle-fill" style="color: #28a745; font-size: 1.2rem;"></i>';
      } else if (!estaDesbloqueada) {
        nuevoIcono = '<i class="bi bi-lock-fill" style="color: #6c757d; font-size: 1rem;"></i>';
      } else {
        nuevoIcono = '<i class="bi bi-chevron-right" style="color: #6c757d; font-size: 1rem;"></i>';
      }
      ramItem.insertAdjacentHTML('beforeend', nuevoIcono);
      
      // Actualizar estilos
      if (!estaDesbloqueada) {
        ramItem.style.opacity = '0.5';
        ramItem.style.cursor = 'not-allowed';
        ramItem.style.pointerEvents = 'none';
      } else {
        ramItem.style.opacity = '1';
        ramItem.style.cursor = 'pointer';
        ramItem.style.pointerEvents = 'auto';
      }
      
      // Resaltar si está activa
      if (esActiva && !estaCompletada) {
        ramItem.style.background = '#fff5f5';
        ramItem.style.border = '2px solid #dc2545';
      } else {
        ramItem.style.background = '#ffffff';
        ramItem.style.border = 'none';
      }
    }
  }
  
  // Actualizar almacenamientos dinámicos
  if (estado.cantidadAlmacenamientos > 0) {
    for (let i = 1; i <= estado.cantidadAlmacenamientos; i++) {
      const almacenamientoItem = document.getElementById(`almacenamiento-${i}-item`);
      if (!almacenamientoItem) continue;
      
      const estaCompletada = estado.categoriasCompletadas.includes(`almacenamiento-${i}`);
      const esActiva = estado.categoriaActual === `almacenamiento-${i}`;
      
      // Determinar si está desbloqueada (se desbloquea cuando hay al menos una RAM)
      const hayMemoriaRAM = Object.keys(estado.productosSeleccionados).some(key => key.startsWith('memoria-ram-'));
      const estaDesbloqueada = hayMemoriaRAM;
      
      // Actualizar icono
      const iconoDerecho = almacenamientoItem.querySelector('.bi-chevron-right, .bi-check-circle-fill, .bi-lock-fill');
      if (iconoDerecho) {
        iconoDerecho.remove();
      }
      
      let nuevoIcono = '';
      if (estaCompletada) {
        nuevoIcono = '<i class="bi bi-check-circle-fill" style="color: #28a745; font-size: 1.2rem;"></i>';
      } else if (!estaDesbloqueada) {
        nuevoIcono = '<i class="bi bi-lock-fill" style="color: #6c757d; font-size: 1rem;"></i>';
      } else {
        nuevoIcono = '<i class="bi bi-chevron-right" style="color: #6c757d; font-size: 1rem;"></i>';
      }
      almacenamientoItem.insertAdjacentHTML('beforeend', nuevoIcono);
      
      // Actualizar estilos
      if (!estaDesbloqueada) {
        almacenamientoItem.style.opacity = '0.5';
        almacenamientoItem.style.cursor = 'not-allowed';
        almacenamientoItem.style.pointerEvents = 'none';
      } else {
        almacenamientoItem.style.opacity = '1';
        almacenamientoItem.style.cursor = 'pointer';
        almacenamientoItem.style.pointerEvents = 'auto';
      }
      
      // Resaltar si está activa
      if (esActiva && !estaCompletada) {
        almacenamientoItem.style.background = '#fff5f5';
        almacenamientoItem.style.border = '2px solid #dc2545';
      } else {
        almacenamientoItem.style.background = '#ffffff';
        almacenamientoItem.style.border = 'none';
      }
    }
  }
}

function crearCategoriasMemoriaRAM(cantidad) {
  const componentList = document.querySelector('.component-list');
  const memoriaRAMItem = document.getElementById('memoria-ram-item');
  
  if (!componentList || !memoriaRAMItem) return;
  
  // Ocultar categoría original de memoria RAM
  memoriaRAMItem.style.display = 'none';
  
  // Eliminar categorías de memoria RAM existentes (si ya se crearon antes)
  for (let i = 1; i <= 10; i++) {
    const existingItem = document.getElementById(`memoria-ram-${i}-item`);
    if (existingItem) {
      existingItem.remove();
    }
  }
  
  // Crear nuevas categorías según la cantidad de módulos
  // Insertar en orden inverso para que queden en orden correcto (1, 2, 3...)
  let elementoReferencia = memoriaRAMItem;
  
  for (let i = 1; i <= cantidad; i++) {
    const ramItemHTML = `
      <div id="memoria-ram-${i}-item" class="component-item mb-2" data-category="memoria-ram-${i}" style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem; background: #ffffff; border-radius: 8px; cursor: pointer; transition: all 0.3s; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <i class="bi bi-memory" style="font-size: 1.5rem; color: #dc2545;"></i>
          <span style="font-weight: 500; color: #333;">Memoria RAM ${i}</span>
        </div>
        <i class="bi bi-chevron-right" style="color: #6c757d; font-size: 1rem;"></i>
      </div>
    `;
    
    // Insertar después del elemento de referencia (que va cambiando)
    elementoReferencia.insertAdjacentHTML('afterend', ramItemHTML);
    
    // Actualizar referencia para el siguiente elemento
    elementoReferencia = document.getElementById(`memoria-ram-${i}-item`);
    
    // Event listener para cada categoría
    if (elementoReferencia) {
      elementoReferencia.addEventListener('click', function() {
        // Solo permitir click si está desbloqueada
        if (estado.productosSeleccionados['placa-madre']) {
          estado.categoriaActual = `memoria-ram-${i}`;
          obtenerProductosPorCategoria('memoria-ram', {
            "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
          });
          actualizarEstadoCategorias();
        }
      });
    }
  }
  
  // Actualizar estados después de crear las categorías
  actualizarEstadoCategorias();
}

function crearCategoriaAlmacenamiento() {
  const componentList = document.querySelector('.component-list');
  const almacenamientoItem = document.getElementById('almacenamiento-item');
  const memoriaRAMItem = document.getElementById('memoria-ram-item');
  
  if (!componentList || !almacenamientoItem) return;

  // Limitar creación por capacidad total disponible (SATA + M.2)
  const limiteTotal = estado.capacidadAlmacenamiento.totalDisponibles;
  if (limiteTotal && estado.cantidadAlmacenamientos >= limiteTotal) {
    return;
  }
  
  // Ocultar categoría original de almacenamiento
  almacenamientoItem.style.display = 'none';
  
  // Incrementar contador de almacenamientos
  estado.cantidadAlmacenamientos++;
  const numero = estado.cantidadAlmacenamientos;
  
  // Buscar el elemento de referencia para insertar después
  let elementoReferencia = null;
  
  // Si hay almacenamientos anteriores, insertar después del último almacenamiento
  if (numero > 1) {
    const ultimoAlmacenamiento = document.getElementById(`almacenamiento-${numero - 1}-item`);
    if (ultimoAlmacenamiento) {
      elementoReferencia = ultimoAlmacenamiento;
    }
  }
  
  // Si es el primer almacenamiento, insertar después del gabinete
  if (!elementoReferencia && numero === 1) {
    const gabineteItem = document.getElementById('gabinete-item');
    if (gabineteItem) {
      elementoReferencia = gabineteItem;
    }
  }
  
  // Fallback: usar almacenamiento original si no se encontró referencia
  if (!elementoReferencia) {
    elementoReferencia = almacenamientoItem;
  }
  
  // Crear nueva categoría de almacenamiento
  const almacenamientoItemHTML = `
    <div id="almacenamiento-${numero}-item" class="component-item mb-2" data-category="almacenamiento-${numero}" style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem; background: #ffffff; border-radius: 8px; cursor: pointer; transition: all 0.3s; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
      <div style="display: flex; align-items: center; gap: 1rem;">
        <i class="bi bi-hdd" style="font-size: 1.5rem; color: #dc2545;"></i>
        <span style="font-weight: 500; color: #333;">Almacenamiento ${numero}</span>
      </div>
      <i class="bi bi-chevron-right" style="color: #6c757d; font-size: 1rem;"></i>
    </div>
  `;
  
  // Insertar después del elemento de referencia
  elementoReferencia.insertAdjacentHTML('afterend', almacenamientoItemHTML);
  
  // Event listener para la nueva categoría
  const nuevoItem = document.getElementById(`almacenamiento-${numero}-item`);
  if (nuevoItem) {
    nuevoItem.addEventListener('click', function() {
      // Verificar si está desbloqueada (necesita gabinete seleccionado)
      if (estado.productosSeleccionados['gabinete']) {
        estado.categoriaActual = `almacenamiento-${numero}`;
        obtenerProductosPorCategoria('almacenamiento', {}, false);
        actualizarEstadoCategorias();
      }
    });
  }
  
  // Actualizar estados después de crear la categoría
  actualizarEstadoCategorias();
}

function agregarProductoAlResumen(producto) {
  // Determinar la categoría correcta ANTES de cualquier cambio
  let categoriaParaGuardar = estado.categoriaActual || 'general';
  
  // Si es memoria RAM numerada, usar la categoría actual directamente
  if (estado.categoriaActual && estado.categoriaActual.startsWith('memoria-ram-')) {
    categoriaParaGuardar = estado.categoriaActual;
  } 
  // Si es almacenamiento numerado, usar la categoría actual directamente
  else if (estado.categoriaActual && estado.categoriaActual.startsWith('almacenamiento-')) {
    categoriaParaGuardar = estado.categoriaActual;
  } else {
    // Para otras categorías, usar el nombre de la categoría base
    const categoriaBase = estado.categoriaActual || 'general';
    categoriaParaGuardar = categoriaBase;
  }
  
  // Si es procesador, extraer socket y cargar placas madre
  if (categoriaParaGuardar === 'procesador') {
    const socket = extraerSocketProcesador(producto.nombre);
    if (socket) {
      estado.socketProcesador = socket;
      console.log(socket);
      
      // Cargar placas madre con filtro de socket
      obtenerProductosPorCategoria('placa-madre', {
        filtro_tab_socket: [socket]
      });
    }
  }
  
  // Si es placa madre, extraer info RAM y crear categorías de memoria
  if (categoriaParaGuardar === 'placa-madre') {
    // Extraer información completa de la placa madre
    const infoPlacaMadre = extraerInfoCompletaPlacaMadre(producto.nombre);
    // Guardar capacidad de almacenamiento que depende de la placa
    estado.capacidadAlmacenamiento.placaSata = infoPlacaMadre.sataCantidad ?? null;
    estado.capacidadAlmacenamiento.placaM2 = infoPlacaMadre.m2Cantidad ?? null;
    recalcularCapacidadAlmacenamiento();
    
    // Mostrar modal informativo
    mostrarModalInfoPlacaMadre(infoPlacaMadre, producto);
    
    const ramInfo = extraerInfoRAMPlacaMadre(producto.nombre);
    if (ramInfo) {
      // Si ya había una placa madre seleccionada y las especificaciones RAM son diferentes,
      // limpiar las memorias RAM seleccionadas
      const placaAnterior = estado.productosSeleccionados['placa-madre'];
      if (placaAnterior) {
        const ramInfoAnterior = extraerInfoRAMPlacaMadre(placaAnterior.nombre);
        if (ramInfoAnterior && (ramInfoAnterior.cantidad !== ramInfo.cantidad || ramInfoAnterior.tipo !== ramInfo.tipo)) {
             // Limpiar memorias RAM seleccionadas
             for (let i = 1; i <= 10; i++) {
               const key = `memoria-ram-${i}`;
               if (estado.productosSeleccionados[key]) {
                 delete estado.productosSeleccionados[key];
                 // Remover de categorías completadas
                 const index = estado.categoriasCompletadas.indexOf(key);
                 if (index > -1) {
                   estado.categoriasCompletadas.splice(index, 1);
                 }
               }
               // También limpiar de categorías omitidas
               const indexOmitida = estado.categoriasOmitidas.indexOf(key);
               if (indexOmitida > -1) {
                 estado.categoriasOmitidas.splice(indexOmitida, 1);
               }
             }
        }
      }
      
      estado.cantidadModulosRAM = ramInfo.cantidad;
      estado.tipoMemoriaRAM = ramInfo.tipo;
      console.log('Cantidad módulos:', ramInfo.cantidad, 'Tipo:', ramInfo.tipo);
      
      // Crear categorías de memoria RAM dinámicamente
      crearCategoriasMemoriaRAM(ramInfo.cantidad);
    }
  }
  
  // Guardar el producto con la categoría correcta
  estado.productosSeleccionados[categoriaParaGuardar] = {
    ...producto,
    cantidad: 1
  };
  
  // Marcar categoría como completada
  if (!estado.categoriasCompletadas.includes(categoriaParaGuardar)) {
    estado.categoriasCompletadas.push(categoriaParaGuardar);
  }
  
  // Si había sido omitida previamente, removerla de la lista de omitidas
  const indexOmitida = estado.categoriasOmitidas.indexOf(categoriaParaGuardar);
  if (indexOmitida > -1) {
    estado.categoriasOmitidas.splice(indexOmitida, 1);
  }
  
  // Si es placa madre, después de guardar, avanzar a la primera memoria RAM
  if (categoriaParaGuardar === 'placa-madre' && estado.cantidadModulosRAM) {
    estado.categoriaActual = 'memoria-ram-1';
    obtenerProductosPorCategoria('memoria-ram', {
      "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
    });
  }
  
  // Si es memoria RAM numerada, avanzar a la siguiente si existe
  if (categoriaParaGuardar.startsWith('memoria-ram-')) {
    const numeroActual = parseInt(categoriaParaGuardar.split('-')[2]);
    const siguienteNumero = numeroActual + 1;
    
    // Si hay más slots disponibles, avanzar a la siguiente memoria RAM
    if (estado.cantidadModulosRAM && siguienteNumero <= estado.cantidadModulosRAM) {
      estado.categoriaActual = `memoria-ram-${siguienteNumero}`;
      obtenerProductosPorCategoria('memoria-ram', {
        "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
      });
    } else {
      // Si no hay más slots RAM, avanzar automáticamente al gabinete
      estado.categoriaActual = 'gabinete';
      obtenerProductosPorCategoria('gabinete', {
        "filtro_categoria": ["29"]
      }, true);
    }
  }
  
  // Si es gabinete, buscar especificaciones y mostrar modal
  if (categoriaParaGuardar === 'gabinete') {
    // Buscar especificaciones del gabinete por SKU (codigo o partno)
    const sku = producto.codigo || producto.partno || producto.id_producto?.toString();
    if (sku) {
      const especificaciones = obtenerEspecificacionesGabinete(sku);
      if (especificaciones) {
        // Mostrar modal con las especificaciones
        mostrarModalInfoGabinete(especificaciones, producto);
        
        // Guardar capacidad SATA por bahías del gabinete (maxHdd/maxSsd/bahiasSata)
        const bahiasSata = especificaciones.bahiasSata ?? especificaciones.maxHdd ?? especificaciones.maxSsd ?? null;
        estado.capacidadAlmacenamiento.gabineteSata = bahiasSata;
        recalcularCapacidadAlmacenamiento();
        
        // Mostrar modal de compatibilidad con placa madre antes de pasar a almacenamiento
        const placaSeleccionada = estado.productosSeleccionados['placa-madre'];
        mostrarModalCompatibilidadAlmacenamiento(producto.nombre, placaSeleccionada?.nombre);
      }
    }
    
    crearCategoriaAlmacenamiento();
    estado.categoriaActual = 'almacenamiento-1';
    // Llamar directamente a obtenerProductos para preservar el número de categoría
    obtenerProductos(CATEGORIAS['almacenamiento'].idFamilia, {}, "1");
  }
  
  // Si es almacenamiento numerado, crear el siguiente automáticamente y avanzar
  if (categoriaParaGuardar.startsWith('almacenamiento-')) {
    // Verificar disponibilidad de slots según tipo de unidad (SATA / M.2)
    const nombreProd = (producto.nombre || '').toLowerCase();
    const esM2 = /m\.?2|nvme/.test(nombreProd);
    const esSata = !esM2; // asumimos no M.2 => SATA tradicional
    
    if (esM2) {
      if (estado.capacidadAlmacenamiento.disponiblesM2 !== null && estado.capacidadAlmacenamiento.disponiblesM2 !== undefined) {
        if (estado.capacidadAlmacenamiento.disponiblesM2 <= 0) {
          alert('Ya no quedan slots M.2 disponibles según la placa/gabinete seleccionados.');
          return;
        }
        estado.capacidadAlmacenamiento.disponiblesM2 -= 1;
      }
    } else if (esSata) {
      if (estado.capacidadAlmacenamiento.disponiblesSata !== null && estado.capacidadAlmacenamiento.disponiblesSata !== undefined) {
        if (estado.capacidadAlmacenamiento.disponiblesSata <= 0) {
          alert('Ya no quedan bahías SATA disponibles según la placa/gabinete seleccionados.');
          return;
        }
        estado.capacidadAlmacenamiento.disponiblesSata -= 1;
      }
    }
    // Recalcular total tras consumir un slot
    const totalRestante = (estado.capacidadAlmacenamiento.disponiblesSata || 0) + (estado.capacidadAlmacenamiento.disponiblesM2 || 0);
    estado.capacidadAlmacenamiento.totalDisponibles = totalRestante > 0 ? totalRestante : 0;
    
    const numeroActual = parseInt(categoriaParaGuardar.split('-')[1]);
    const siguienteNumero = numeroActual + 1;

    // Crear el siguiente almacenamiento automáticamente si no existe
    if (totalRestante > 0 && !document.getElementById(`almacenamiento-${siguienteNumero}-item`)) {
      crearCategoriaAlmacenamiento();
    }

    if (totalRestante > 0) {
      // Avanzar al siguiente almacenamiento si aún hay slots
      estado.categoriaActual = `almacenamiento-${siguienteNumero}`;
      obtenerProductos(CATEGORIAS['almacenamiento'].idFamilia, {}, "1");
    } else {
      // Si ya no hay slots, continuar flujo a tarjeta gráfica
      estado.categoriaActual = 'tarjeta-grafica';
      obtenerProductosPorCategoria('tarjeta-grafica', {}, true);
    }
  }
  
  // Si es el último almacenamiento (o el usuario decide no agregar más), avanzar a tarjeta gráfica
  // Esto se manejará cuando el usuario haga clic en "Continuar" o similar, por ahora avanzamos automáticamente
  // después de cada almacenamiento, pero el usuario puede agregar más si lo desea
  
  // Si es tarjeta gráfica, después de guardar, avanzar a la fuente de poder
  if (categoriaParaGuardar === 'tarjeta-grafica') {
    estado.categoriaActual = 'fuente-poder';
    obtenerProductosPorCategoria('fuente-poder', {}, true);
  }
  
  // Si es fuente de poder, después de guardar, avanzar a la ventilación
  if (categoriaParaGuardar === 'fuente-poder') {
    estado.categoriaActual = 'ventilacion';
    obtenerProductosPorCategoria('ventilacion', {}, true);
  }
  
  actualizarResumen();
  actualizarEstadoCategorias();
}

// Función para omitir un slot de memoria RAM (disponible globalmente)
function omitirSlotRAM() {
  // Verificar que estamos en una categoría de memoria RAM numerada
  if (!estado.categoriaActual || !estado.categoriaActual.startsWith('memoria-ram-')) {
    return;
  }
  
  const categoriaActual = estado.categoriaActual;
  const numeroActual = parseInt(categoriaActual.split('-')[2]);
  
  // La Memoria RAM 1 es obligatoria (sin ella el PC no dará video)
  if (numeroActual === 1) {
    console.warn('La Memoria RAM 1 es obligatoria y no puede ser omitida');
    return;
  }
  
  const siguienteNumero = numeroActual + 1;
  
  // Si había un producto seleccionado en este slot, eliminarlo del resumen
  if (estado.productosSeleccionados[categoriaActual]) {
    delete estado.productosSeleccionados[categoriaActual];
  }
  
  // Marcar la categoría actual como completada y omitida (sin producto)
  if (!estado.categoriasCompletadas.includes(categoriaActual)) {
    estado.categoriasCompletadas.push(categoriaActual);
  }
  if (!estado.categoriasOmitidas.includes(categoriaActual)) {
    estado.categoriasOmitidas.push(categoriaActual);
  }
  
  // Si hay más slots disponibles, avanzar a la siguiente memoria RAM
  if (estado.cantidadModulosRAM && siguienteNumero <= estado.cantidadModulosRAM) {
    estado.categoriaActual = `memoria-ram-${siguienteNumero}`;
    obtenerProductosPorCategoria('memoria-ram', {
      "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
    });
  } else {
    // Si no hay más slots RAM, avanzar automáticamente al gabinete
    estado.categoriaActual = 'gabinete';
    obtenerProductosPorCategoria('gabinete', {
      "filtro_categoria": ["29"]
    }, true);
  }
  
  actualizarResumen();
  actualizarEstadoCategorias();
}

// Hacer la función disponible globalmente
window.omitirSlotRAM = omitirSlotRAM;

function actualizarResumen() {
  const summaryItems = document.getElementById('pc-summary-items');
  if (!summaryItems) return;

  // Ocultar selector de cantidad (siempre es 1)
  const quantitySelector = document.querySelector('.quantity-selector');
  if (quantitySelector) {
    quantitySelector.style.display = 'none';
  }

  summaryItems.innerHTML = '';

  let total = 0;

  Object.keys(estado.productosSeleccionados).forEach(key => {
    const producto = estado.productosSeleccionados[key];
    const precio = parseFloat(producto.precio) || 0;
    total += precio;

    // Determinar el nombre a mostrar
    let nombreDisplay = producto.nombre;
    if (key.startsWith('memoria-ram-')) {
      const slotNum = key.split('-')[2];
      nombreDisplay = `Memoria RAM ${slotNum}: ${producto.nombre}`;
    } else if (key.startsWith('almacenamiento-')) {
      const slotNum = key.split('-')[1];
      nombreDisplay = `Almacenamiento ${slotNum}: ${producto.nombre}`;
    }

    const itemHTML = `
      <div class="d-flex align-items-center gap-2 mb-2 p-2" style="background: #f8f9fa; border-radius: 6px;">
        <img src="https://sandos.cl/${producto.fotoMini || producto.foto || '/fotos/nodisponible.png'}" 
             alt="${producto.nombre}" 
             style="width: 50px; height: 50px; object-fit: contain; border-radius: 4px;">
        <div class="flex-grow-1" style="min-width: 0;">
          <div style="font-size: 0.8rem; font-weight: 500; color: #333; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${nombreDisplay}
          </div>
          <div class="d-flex align-items-center gap-2 mt-1">
            <span style="font-size: 0.85rem; font-weight: bold; color: #dc2545; margin-left: auto;">
              ${producto.precioFmt || producto.precio || '0'}
            </span>
          </div>
        </div>
      </div>
    `;
    summaryItems.insertAdjacentHTML('beforeend', itemHTML);
  });

  // Actualizar total
  const totalAmount = document.getElementById('pc-total-amount');
  if (totalAmount) {
    totalAmount.textContent = total.toLocaleString('es-CL', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }
}

function renderizarPaginacion(paginacionData) {
  const pagination = document.getElementById('pagination');
  if (!pagination || !paginacionData || paginacionData.length === 0) {
    if (pagination) pagination.innerHTML = '';
    return;
  }

  let paginationHTML = '';

  paginacionData.forEach(item => {
    const clase = `page-item${item.class || ''}${item.activo ? ' active' : ''}`;
    const disabled = item.class && item.class.includes('disabled') ? 'disabled' : '';
    
    if (disabled) {
      paginationHTML += `
        <li class="${clase}">
          <span class="page-link">${item.name}</span>
        </li>
      `;
    } else {
      paginationHTML += `
        <li class="${clase}">
          <a class="page-link" href="#" data-page="${item.pagina}">${item.name}</a>
        </li>
      `;
    }
  });

  pagination.innerHTML = paginationHTML;

  // Event listeners para los links de paginación
  pagination.querySelectorAll('a.page-link').forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const nuevaPagina = this.getAttribute('data-page');
      if (nuevaPagina && nuevaPagina !== estado.paginaActual.toString()) {
        estado.paginaActual = parseInt(nuevaPagina);
        obtenerProductos(
          estado.parametrosActuales.idFamilia,
          estado.parametrosActuales.parametrosAdicionales,
          nuevaPagina
        );
      }
    });
  });
}

function obtenerProductos(idFamilia, parametrosAdicionales = {}, page = "1") {
  if (typeof WebAxios === 'undefined') {
    console.error('WebAxios no está disponible');
    return;
  }

  // Guardar parámetros actuales para la paginación
  estado.parametrosActuales = { idFamilia, parametrosAdicionales };
  estado.paginaActual = parseInt(page);

  const param = {
    tipo: "3",
    page: page,
    idFamilia: idFamilia,
    ...parametrosAdicionales
  };

  WebAxios.sendPOST('/servicio/producto', param, null, false).then(resp => {
    if (resp.isOK()) {
      const productos = resp.data.resultado?.items || [];
      const totalProductos = resp.data.resultado?.productos?.count || 0;
      const paginacion = resp.data.resultado?.paginacion || [];
      
      renderizarProductos(productos);
      renderizarPaginacion(paginacion);
      
      // Actualizar contador de productos
      const productsCount = document.getElementById('products-count');
      if (productsCount) {
        productsCount.textContent = `${totalProductos} componente${totalProductos !== 1 ? 's' : ''}`;
      }
      
      // Actualizar título de categoría
      const categoryTitle = document.getElementById('category-title');
      if (categoryTitle) {
        const titulos = {
          'procesador': 'PROCESADORES',
          'placa-madre': 'PLACAS MADRE',
          'memoria-ram': 'MEMORIA RAM',
          'almacenamiento': 'ALMACENAMIENTO',
          'gabinete': 'GABINETES',
          'tarjeta-grafica': 'TARJETAS GRÁFICAS',
          'fuente-poder': 'FUENTES DE PODER',
          'ventilacion': 'VENTILACIÓN',
          'refrigeracion-liquida': 'REFRIGERACIÓN LÍQUIDA'
        };
        
        // Si es memoria RAM numerada (memoria-ram-1, memoria-ram-2, etc.)
        if (estado.categoriaActual && estado.categoriaActual.startsWith('memoria-ram-')) {
          const numero = estado.categoriaActual.split('-')[2];
          categoryTitle.textContent = `MEMORIA RAM ${numero}`;
        } 
        // Si es almacenamiento numerado (almacenamiento-1, almacenamiento-2, etc.)
        else if (estado.categoriaActual && estado.categoriaActual.startsWith('almacenamiento-')) {
          const numero = estado.categoriaActual.split('-')[1];
          categoryTitle.textContent = `ALMACENAMIENTO ${numero}`;
        } else {
          categoryTitle.textContent = titulos[estado.categoriaActual] || 'PRODUCTOS';
        }
      }
      
      // Mostrar/ocultar botón de omitir slot RAM
      // La Memoria RAM 1 es obligatoria (sin ella el PC no dará video)
      const skipRAMButton = document.getElementById('skip-ram-button');
      if (skipRAMButton) {
        if (estado.categoriaActual && estado.categoriaActual.startsWith('memoria-ram-')) {
          // Solo mostrar el botón si NO es memoria-ram-1 (la primera es obligatoria)
          const numeroRAM = parseInt(estado.categoriaActual.split('-')[2]);
          if (numeroRAM === 1) {
            skipRAMButton.style.display = 'none';
          } else {
            skipRAMButton.style.display = 'block';
          }
        } else {
          skipRAMButton.style.display = 'none';
        }
      }
      
      // Mostrar sección de productos y ocultar selección de plataforma
      const platformSection = document.getElementById('platform-section');
      const productsSection = document.getElementById('products-section');
      if (platformSection) platformSection.style.display = 'none';
      if (productsSection) productsSection.style.display = 'block';
      
      // Actualizar estados de categorías
      actualizarEstadoCategorias();
    }
  }).catch(error => {
    console.error(error);
  });
}

function obtenerProductosPorCategoria(categoria, parametrosAdicionales = {}, forzarCategoria = false) {
  const configCategoria = CATEGORIAS[categoria];
  
  if (!configCategoria) {
    console.error(`Categoría "${categoria}" no encontrada`);
    return;
  }

  // Si se fuerza la categoría (desde sidebar) o si no es memoria RAM/almacenamiento numerada, actualizar
  // Si es memoria RAM/almacenamiento numerada y no se fuerza, preservar la categoría actual
  if (forzarCategoria || !estado.categoriaActual || 
      (!estado.categoriaActual.startsWith('memoria-ram-') && !estado.categoriaActual.startsWith('almacenamiento-'))) {
    estado.categoriaActual = categoria;
  }
  estado.paginaActual = 1; // Resetear a página 1 al cambiar de categoría
  obtenerProductos(configCategoria.idFamilia, parametrosAdicionales, "1");
}

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
  // Event listeners para selección de plataforma (Intel/AMD)
  document.querySelectorAll('input[name="platform"]').forEach(radio => {
    radio.addEventListener('change', function() {
      if (this.checked) {
        estado.tipoPlataforma = this.value;
        console.log('Plataforma seleccionada:', estado.tipoPlataforma);
        
        // Actualizar estados de categorías
        actualizarEstadoCategorias();
        
        // Consumir procesadores con filtro de marca
        obtenerProductosPorCategoria('procesador', {
          filtro_marca: [estado.tipoPlataforma]
        });
      }
    });
  });

  // Event listeners para items del sidebar
  document.querySelectorAll('.component-item[data-category]').forEach(item => {
    item.addEventListener('click', function(e) {
      const categoria = this.getAttribute('data-category');
      
      // Verificar si la categoría está desbloqueada
      const estaDesbloqueada = verificarCategoriaDesbloqueada(categoria);
      if (!estaDesbloqueada) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      
      // Si es procesador y ya hay plataforma seleccionada, mantener filtro
      if (categoria === 'procesador' && estado.tipoPlataforma) {
        obtenerProductosPorCategoria('procesador', {
          filtro_marca: [estado.tipoPlataforma]
        }, true); // Forzar actualización de categoría
      }
      // Si es placa madre y ya hay socket del procesador, aplicar filtro
      else if (categoria === 'placa-madre' && estado.socketProcesador) {
        obtenerProductosPorCategoria('placa-madre', {
          filtro_tab_socket: [estado.socketProcesador]
        }, true); // Forzar actualización de categoría
      }
      // Si es memoria RAM y ya hay tipo de memoria, aplicar filtro
      // Si hay memorias RAM dinámicas creadas, redirigir a la primera
      else if (categoria === 'memoria-ram') {
        if (estado.cantidadModulosRAM && estado.tipoMemoriaRAM) {
          // Si ya se crearon categorías dinámicas, ir a la primera
          estado.categoriaActual = 'memoria-ram-1';
          obtenerProductosPorCategoria('memoria-ram', {
            "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
          }, false); // No forzar, ya se estableció memoria-ram-1
        } else if (estado.tipoMemoriaRAM) {
          // Si hay tipo pero no se han creado categorías, cargar normalmente
          obtenerProductosPorCategoria('memoria-ram', {
            "filtro_tab_tipo-de-memoria": [estado.tipoMemoriaRAM]
          }, true); // Forzar actualización de categoría
        } else {
          // Si no hay tipo, cargar sin filtros
          obtenerProductosPorCategoria('memoria-ram', {}, true); // Forzar actualización de categoría
        }
      }
      // Si es almacenamiento, verificar si hay almacenamientos dinámicos
      else if (categoria === 'almacenamiento') {
        if (estado.cantidadAlmacenamientos > 0) {
          // Si ya se crearon categorías dinámicas, ir a la primera
          estado.categoriaActual = 'almacenamiento-1';
          obtenerProductosPorCategoria('almacenamiento', {}, false);
        } else {
          // Si no hay categorías dinámicas, crear la primera
          crearCategoriaAlmacenamiento();
          estado.categoriaActual = 'almacenamiento-1';
          obtenerProductosPorCategoria('almacenamiento', {}, false);
        }
      }
      // Si es gabinete, aplicar filtro de categoría
      else if (categoria === 'gabinete') {
        obtenerProductosPorCategoria('gabinete', {
          "filtro_categoria": ["29"]
        }, true); // Forzar actualización de categoría
      }
      // Para otras categorías, cargar sin filtros adicionales
      else if (CATEGORIAS[categoria]) {
        obtenerProductosPorCategoria(categoria, {}, true); // Forzar actualización de categoría
      }
      
      actualizarEstadoCategorias();
    });
  });
  
  // Inicializar estados al cargar la página
  actualizarEstadoCategorias();
});

// Función para verificar si una categoría está desbloqueada
function verificarCategoriaDesbloqueada(categoria) {
  // Procesador siempre disponible después de seleccionar plataforma
  if (categoria === 'procesador') {
    return estado.tipoPlataforma !== null;
  }
  
  // Placa madre se desbloquea cuando hay procesador seleccionado
  if (categoria === 'placa-madre') {
    return estado.productosSeleccionados['procesador'] !== undefined;
  }
  
  // Memoria RAM se desbloquea cuando hay placa madre seleccionada
  if (categoria === 'memoria-ram' || categoria.startsWith('memoria-ram-')) {
    return estado.productosSeleccionados['placa-madre'] !== undefined;
  }
  
  // Gabinete se desbloquea cuando hay al menos una memoria RAM seleccionada
  if (categoria === 'gabinete') {
    const hayMemoriaRAM = Object.keys(estado.productosSeleccionados).some(key => key.startsWith('memoria-ram-'));
    return hayMemoriaRAM;
  }
  
  // Almacenamiento se desbloquea cuando hay gabinete seleccionado
  if (categoria === 'almacenamiento' || categoria.startsWith('almacenamiento-')) {
    return estado.productosSeleccionados['gabinete'] !== undefined;
  }
  
  // Otras categorías se desbloquean después de procesador
  if (['tarjeta-grafica', 'fuente-poder', 'ventilacion', 'ensamblado'].includes(categoria)) {
    return estado.productosSeleccionados['procesador'] !== undefined;
  }
  
  return false;
}
