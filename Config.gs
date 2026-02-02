/**
 * MEDAILY - Configuración Global
 * 
 * Centraliza todas las constantes y configuraciones del sistema.
 * IMPORTANTE: Actualizar SHEET_ID y EMAIL antes de ejecutar.
 */

const CONFIG = {
  // Google Sheets Configuration
  SHEET_ID: 'TU_SHEET_ID_AQUI', // Reemplazar con el ID de tu Google Sheet
  SHEET_NAME_PAPERS: 'PAPERS',
  SHEET_NAME_LOGS: 'LOGS',
  
  // Email Configuration
  EMAIL: 'tu-email@ejemplo.com', // Email para notificaciones
  EMAIL_SUBJECT: 'MEDAILY - Reporte de Indexación Diaria',
  
  // PubMed API Configuration
  PUBMED_BASE_URL: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',
  PUBMED_ESEARCH: 'esearch.fcgi',
  PUBMED_ESUMMARY: 'esummary.fcgi',
  PUBMED_EFETCH: 'efetch.fcgi',
  PUBMED_DB: 'pubmed',
  PUBMED_RETMODE_JSON: 'json',
  PUBMED_RETMODE_XML: 'xml',
  PUBMED_RETTYPE_ABSTRACT: 'abstract',
  
  // Rate Limiting
  API_DELAY_MS: 500, // 500ms entre requests (respetar límite de 10 req/seg)
  
  // Papers Configuration
  PAPERS_PER_DAY: {
    'Medicina General': 2,
    'Cardiología': 1,
    'Diabetes': 1
  },
  
  // Text Processing
  MAX_TITULO_LENGTH: 200,
  MAX_RESUMEN_LENGTH: 280,
  
  // Date Range for Papers
  DATE_RANGE_DAYS: 365, // Últimos 365 días
  
  // Trigger Configuration
  TRIGGER_HOUR: 6, // 6 AM
  
  // PubMed Query Templates
  QUERIES: {
    'Medicina General': {
      terms: '(primary care OR general practitioner)',
      count: 2
    },
    'Cardiología': {
      terms: '(cardiology OR heart disease)',
      count: 1
    },
    'Diabetes': {
      terms: '(diabetes mellitus)',
      count: 1
    }
  },
  
  // Filtros comunes para todas las búsquedas
  COMMON_FILTERS: [
    'free full text[filter]',
    'humans[filter]',
    'english[language]',
    'hasabstract',
    '(Review[ptyp] OR Clinical Trial[ptyp] OR Meta-Analysis[ptyp])'
  ],
  
  // Unsplash Images por Especialidad
  UNSPLASH_IMAGES: {
    'Medicina General': 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
    'Cardiología': 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800',
    'Diabetes': 'https://images.unsplash.com/photo-1579154204845-5f0f0b6e4f5e?w=800'
  },
  
  // Headers para Google Sheets
  PAPERS_HEADERS: [
    'fecha',
    'titulo',
    'resumen',
    'link',
    'especialidad',
    'autor',
    'imagen',
    'pubmed_id'
  ],
  
  LOGS_HEADERS: [
    'timestamp',
    'status',
    'papers_count',
    'errors',
    'api_requests'
  ]
};

/**
 * Obtiene la configuración global
 * @returns {Object} Objeto de configuración
 */
function getConfig() {
  return CONFIG;
}

/**
 * Construye una query completa de PubMed con filtros
 * @param {string} especialidad - Nombre de la especialidad
 * @returns {string} Query construida con todos los filtros
 */
function construirQuery(especialidad) {
  const queryConfig = CONFIG.QUERIES[especialidad];
  if (!queryConfig) {
    throw new Error(`Especialidad no configurada: ${especialidad}`);
  }
  
  // Construir query base
  let query = queryConfig.terms;
  
  // Agregar filtros comunes
  CONFIG.COMMON_FILTERS.forEach(filter => {
    query += ' AND ' + filter;
  });
  
  // Agregar rango de fechas (últimos 365 días)
  query += ` AND ${CONFIG.DATE_RANGE_DAYS}[pdat]`;
  
  return query;
}

/**
 * Valida que la configuración esté completa
 * @throws {Error} Si falta configuración crítica
 */
function validarConfiguracion() {
  if (CONFIG.SHEET_ID === 'TU_SHEET_ID_AQUI') {
    throw new Error('ERROR: Debes configurar SHEET_ID en Config.gs');
  }
  
  if (CONFIG.EMAIL === 'tu-email@ejemplo.com') {
    throw new Error('ERROR: Debes configurar EMAIL en Config.gs');
  }
  
  // Verificar que el Sheet existe
  try {
    SpreadsheetApp.openById(CONFIG.SHEET_ID);
  } catch (e) {
    throw new Error('ERROR: No se puede acceder al Google Sheet. Verifica SHEET_ID.');
  }
  
  Logger.log('✓ Configuración validada correctamente');
}
