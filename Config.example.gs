/**
 * MEDAILY - Archivo de Ejemplo de Configuración
 * 
 * INSTRUCCIONES:
 * 1. Copia este contenido a Config.gs
 * 2. Reemplaza 'TU_SHEET_ID_AQUI' con el ID real de tu Google Sheet
 * 3. Reemplaza 'tu-email@ejemplo.com' con tu email real
 * 4. Guarda los cambios
 * 
 * PERSONALIZACIÓN OPCIONAL:
 * - Cambia TRIGGER_HOUR para ejecutar a diferente hora
 * - Modifica PAPERS_PER_DAY para más/menos papers
 * - Ajusta QUERIES para diferentes especialidades
 * - Cambia MAX_RESUMEN_LENGTH para abstracts más largos/cortos
 */

const CONFIG = {
  // ============================================================================
  // CONFIGURACIÓN OBLIGATORIA - DEBES ACTUALIZAR ESTOS VALORES
  // ============================================================================
  
  SHEET_ID: 'TU_SHEET_ID_AQUI', // ← IMPORTANTE: Reemplazar con tu Sheet ID
  EMAIL: 'tu-email@ejemplo.com', // ← IMPORTANTE: Reemplazar con tu email
  
  // ============================================================================
  // CONFIGURACIÓN DE GOOGLE SHEETS
  // ============================================================================
  
  SHEET_NAME_PAPERS: 'PAPERS',
  SHEET_NAME_LOGS: 'LOGS',
  
  // ============================================================================
  // CONFIGURACIÓN DE EMAIL
  // ============================================================================
  
  EMAIL_SUBJECT: 'MEDAILY - Reporte de Indexación Diaria',
  
  // ============================================================================
  // CONFIGURACIÓN DE PUBMED API
  // ============================================================================
  
  PUBMED_BASE_URL: 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/',
  PUBMED_ESEARCH: 'esearch.fcgi',
  PUBMED_ESUMMARY: 'esummary.fcgi',
  PUBMED_EFETCH: 'efetch.fcgi',
  PUBMED_DB: 'pubmed',
  PUBMED_RETMODE_JSON: 'json',
  PUBMED_RETMODE_XML: 'xml',
  PUBMED_RETTYPE_ABSTRACT: 'abstract',
  
  // ============================================================================
  // RATE LIMITING (NO MODIFICAR A MENOS QUE SEPAS LO QUE HACES)
  // ============================================================================
  
  API_DELAY_MS: 500, // 500ms entre requests (2 req/seg, límite es 10 req/seg)
  
  // ============================================================================
  // CONFIGURACIÓN DE PAPERS POR DÍA
  // Puedes modificar las cantidades según tus necesidades
  // ============================================================================
  
  PAPERS_PER_DAY: {
    'Medicina General': 2,
    'Cardiología': 1,
    'Diabetes': 1
  },
  
  // ============================================================================
  // CONFIGURACIÓN DE TEXTO
  // ============================================================================
  
  MAX_TITULO_LENGTH: 200,
  MAX_RESUMEN_LENGTH: 280, // Tipo "tweet", puedes aumentar si deseas
  
  // ============================================================================
  // CONFIGURACIÓN DE FECHAS
  // ============================================================================
  
  DATE_RANGE_DAYS: 365, // Buscar papers de los últimos 365 días
  
  // ============================================================================
  // CONFIGURACIÓN DE TRIGGER
  // ============================================================================
  
  TRIGGER_HOUR: 6, // Ejecutar a las 6 AM (cambia según tu preferencia)
  
  // ============================================================================
  // QUERIES DE BÚSQUEDA POR ESPECIALIDAD
  // Personaliza los términos de búsqueda según tus intereses
  // ============================================================================
  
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
    
    // EJEMPLOS DE OTRAS ESPECIALIDADES (descomenta para usar):
    
    // 'Neurología': {
    //   terms: '(neurology OR brain OR neurological)',
    //   count: 1
    // },
    
    // 'Oncología': {
    //   terms: '(cancer OR oncology OR tumor)',
    //   count: 1
    // },
    
    // 'Pediatría': {
    //   terms: '(pediatrics OR children OR pediatric)',
    //   count: 1
    // },
    
    // 'Psiquiatría': {
    //   terms: '(psychiatry OR mental health OR depression)',
    //   count: 1
    // },
    
    // 'Dermatología': {
    //   terms: '(dermatology OR skin)',
    //   count: 1
    // }
  },
  
  // ============================================================================
  // FILTROS COMUNES PARA TODAS LAS BÚSQUEDAS
  // Estos se aplican automáticamente a todas las queries
  // ============================================================================
  
  COMMON_FILTERS: [
    'free full text[filter]',
    'humans[filter]',
    'english[language]',
    'hasabstract',
    '(Review[ptyp] OR Clinical Trial[ptyp] OR Meta-Analysis[ptyp])'
  ],
  
  // ============================================================================
  // IMÁGENES POR ESPECIALIDAD (UNSPLASH)
  // Personaliza las URLs según tus preferencias
  // ============================================================================
  
  UNSPLASH_IMAGES: {
    'Medicina General': 'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
    'Cardiología': 'https://images.unsplash.com/photo-1628348068343-c6a848d2b6dd?w=800',
    'Diabetes': 'https://images.unsplash.com/photo-1579154204845-5f0f0b6e4f5e?w=800'
    
    // EJEMPLOS PARA OTRAS ESPECIALIDADES:
    
    // 'Neurología': 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=800',
    // 'Oncología': 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800',
    // 'Pediatría': 'https://images.unsplash.com/photo-1541692641319-981cc79ee10a?w=800',
    // 'Psiquiatría': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800',
    // 'Dermatología': 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=800'
  },
  
  // ============================================================================
  // HEADERS DE GOOGLE SHEETS (NO MODIFICAR)
  // ============================================================================
  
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
  
  let query = queryConfig.terms;
  
  CONFIG.COMMON_FILTERS.forEach(filter => {
    query += ' AND ' + filter;
  });
  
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
  
  try {
    SpreadsheetApp.openById(CONFIG.SHEET_ID);
  } catch (e) {
    throw new Error('ERROR: No se puede acceder al Google Sheet. Verifica SHEET_ID.');
  }
  
  Logger.log('✓ Configuración validada correctamente');
}
