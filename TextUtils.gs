/**
 * MEDAILY - Utilidades de Procesamiento de Texto
 * 
 * Funciones para limpiar, truncar y formatear texto extraído de PubMed.
 */

/**
 * Limpia texto eliminando HTML tags y entities
 * @param {string} texto - Texto a limpiar
 * @returns {string} Texto limpio
 */
function limpiarTexto(texto) {
  if (!texto) return '';
  
  let limpio = texto;
  
  // Remover tags HTML
  limpio = limpio.replace(/<[^>]*>/g, '');
  
  // Convertir entities HTML comunes
  const entities = {
    '&amp;': '&',
    '&lt;': '<',
    '&gt;': '>',
    '&quot;': '"',
    '&#39;': "'",
    '&apos;': "'",
    '&nbsp;': ' ',
    '&ndash;': '–',
    '&mdash;': '—',
    '&copy;': '©',
    '&reg;': '®',
    '&trade;': '™'
  };
  
  Object.keys(entities).forEach(entity => {
    limpio = limpio.replace(new RegExp(entity, 'g'), entities[entity]);
  });
  
  // Remover cualquier entity que quede (&...;)
  limpio = limpio.replace(/&[a-zA-Z0-9#]+;/g, '');
  
  // Normalizar espacios
  limpio = limpio.replace(/\s+/g, ' ');
  limpio = limpio.trim();
  
  return limpio;
}

/**
 * Trunca texto a un máximo de caracteres manteniendo integridad de palabras
 * @param {string} texto - Texto a truncar
 * @param {number} maxChars - Máximo de caracteres
 * @returns {string} Texto truncado
 */
function truncarTexto(texto, maxChars) {
  if (!texto) return '';
  
  // Limpiar primero
  let limpio = limpiarTexto(texto);
  
  // Si ya es menor, retornar
  if (limpio.length <= maxChars) {
    return limpio;
  }
  
  // Truncar en el espacio más cercano antes del límite
  let truncado = limpio.substring(0, maxChars);
  
  // Buscar el último espacio
  const ultimoEspacio = truncado.lastIndexOf(' ');
  
  if (ultimoEspacio > 0) {
    truncado = truncado.substring(0, ultimoEspacio);
  }
  
  // Agregar puntos suspensivos
  truncado += '...';
  
  return truncado;
}

/**
 * Extrae el nombre del primer autor y formatea como "FirstAuthor et al"
 * @param {Array} autores - Array de autores del paper
 * @returns {string} Autor formateado
 */
function formatearAutor(autores) {
  if (!autores || autores.length === 0) {
    return 'Unknown Author';
  }
  
  let primerAutor = '';
  
  // Si es string, convertir a objeto
  if (typeof autores === 'string') {
    primerAutor = autores;
  } else if (Array.isArray(autores)) {
    // Tomar el primer autor
    const autor = autores[0];
    if (typeof autor === 'string') {
      primerAutor = autor;
    } else if (autor.name) {
      primerAutor = autor.name;
    }
  } else if (autores.name) {
    primerAutor = autores.name;
  }
  
  // Limpiar el nombre
  primerAutor = limpiarTexto(primerAutor);
  
  // Extraer apellido (generalmente lo último)
  const partes = primerAutor.split(' ');
  const apellido = partes[partes.length - 1];
  
  // Formatear
  if (autores.length > 1 || primerAutor.includes(',')) {
    return `${apellido} et al`;
  } else {
    return apellido;
  }
}

/**
 * Normaliza un título eliminando exceso de espacios y puntuación
 * @param {string} titulo - Título a normalizar
 * @returns {string} Título normalizado
 */
function normalizarTitulo(titulo) {
  if (!titulo) return '';
  
  let normalizado = limpiarTexto(titulo);
  
  // Truncar si excede el máximo
  if (normalizado.length > CONFIG.MAX_TITULO_LENGTH) {
    normalizado = truncarTexto(normalizado, CONFIG.MAX_TITULO_LENGTH);
  }
  
  // Capitalizar primera letra si está en minúscula
  if (normalizado.length > 0) {
    normalizado = normalizado.charAt(0).toUpperCase() + normalizado.slice(1);
  }
  
  return normalizado;
}

/**
 * Extrae texto de un nodo XML (maneja CDATA y text nodes)
 * @param {string} xml - String XML
 * @param {string} tagName - Nombre del tag a extraer
 * @returns {string} Texto extraído
 */
function extraerTextoXML(xml, tagName) {
  if (!xml) return '';
  
  // Patrón para encontrar el contenido del tag (incluyendo CDATA)
  const pattern = new RegExp(`<${tagName}[^>]*>(.*?)<\/${tagName}>`, 'is');
  const match = xml.match(pattern);
  
  if (!match) return '';
  
  let contenido = match[1];
  
  // Remover CDATA si existe
  contenido = contenido.replace(/<!\[CDATA\[(.*?)\]\]>/gs, '$1');
  
  return limpiarTexto(contenido);
}

/**
 * Sanitiza una URL para asegurar que es válida
 * @param {string} url - URL a sanitizar
 * @returns {string} URL sanitizada
 */
function sanitizarURL(url) {
  if (!url) return '';
  
  // Limpiar espacios
  url = url.trim();
  
  // Validar que es una URL
  if (!url.match(/^https?:\/\//)) {
    return '';
  }
  
  return url;
}

/**
 * Formatea una fecha a string YYYY-MM-DD
 * @param {Date} fecha - Fecha a formatear
 * @returns {string} Fecha formateada
 */
function formatearFecha(fecha) {
  if (!fecha) fecha = new Date();
  
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  
  return `${year}-${month}-${day}`;
}

/**
 * Valida que un texto no esté vacío después de limpiarlo
 * @param {string} texto - Texto a validar
 * @returns {boolean} True si es válido
 */
function esTextoValido(texto) {
  if (!texto) return false;
  const limpio = limpiarTexto(texto);
  return limpio.length > 0;
}
