/**
 * MEDAILY - Cliente de PubMed API
 * 
 * Maneja todas las interacciones con la API E-utilities de PubMed/NCBI.
 * Implementa rate limiting y error handling robusto.
 */

/**
 * Contador global de requests API (para logging)
 */
let API_REQUEST_COUNT = 0;

/**
 * Resetea el contador de requests API
 */
function resetearContadorAPI() {
  API_REQUEST_COUNT = 0;
}

/**
 * Obtiene el contador actual de requests API
 * @returns {number} Cantidad de requests realizados
 */
function obtenerContadorAPI() {
  return API_REQUEST_COUNT;
}

/**
 * Realiza un request a PubMed con rate limiting
 * @param {string} url - URL completa del request
 * @returns {string} Respuesta del servidor
 */
function realizarRequestPubMed(url) {
  try {
    // Rate limiting: esperar antes de cada request
    Utilities.sleep(CONFIG.API_DELAY_MS);
    
    Logger.log(`API Request: ${url}`);
    
    const response = UrlFetchApp.fetch(url, {
      muteHttpExceptions: true
    });
    
    API_REQUEST_COUNT++;
    
    const responseCode = response.getResponseCode();
    
    if (responseCode !== 200) {
      throw new Error(`PubMed API error: HTTP ${responseCode}`);
    }
    
    return response.getContentText();
    
  } catch (e) {
    Logger.log(`ERROR en request PubMed: ${e.message}`);
    throw e;
  }
}

/**
 * Busca papers en PubMed y retorna lista de PMIDs
 * @param {string} query - Query de búsqueda
 * @param {number} maxResults - Máximo de resultados a retornar
 * @returns {Array<string>} Array de PMIDs
 */
function buscarPapers(query, maxResults) {
  try {
    // Construir URL para esearch
    const baseUrl = CONFIG.PUBMED_BASE_URL + CONFIG.PUBMED_ESEARCH;
    const params = {
      db: CONFIG.PUBMED_DB,
      term: query,
      retmax: maxResults * 3, // Pedir más para tener margen (pueden haber duplicados)
      retmode: CONFIG.PUBMED_RETMODE_JSON,
      sort: 'relevance',
      usehistory: 'n'
    };
    
    const url = baseUrl + '?' + Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const respuesta = realizarRequestPubMed(url);
    const data = JSON.parse(respuesta);
    
    if (!data.esearchresult || !data.esearchresult.idlist) {
      Logger.log('No se encontraron resultados para la query');
      return [];
    }
    
    const pmids = data.esearchresult.idlist;
    Logger.log(`Encontrados ${pmids.length} PMIDs para query: ${query.substring(0, 50)}...`);
    
    return pmids;
    
  } catch (e) {
    Logger.log(`ERROR en buscarPapers: ${e.message}`);
    return [];
  }
}

/**
 * Obtiene metadata de papers usando esummary
 * @param {Array<string>} pmids - Array de PMIDs
 * @returns {Object} Objeto con metadata indexada por PMID
 */
function obtenerMetadata(pmids) {
  try {
    if (!pmids || pmids.length === 0) {
      return {};
    }
    
    // Construir URL para esummary
    const baseUrl = CONFIG.PUBMED_BASE_URL + CONFIG.PUBMED_ESUMMARY;
    const params = {
      db: CONFIG.PUBMED_DB,
      id: pmids.join(','),
      retmode: CONFIG.PUBMED_RETMODE_JSON
    };
    
    const url = baseUrl + '?' + Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const respuesta = realizarRequestPubMed(url);
    const data = JSON.parse(respuesta);
    
    if (!data.result) {
      Logger.log('No se obtuvo metadata');
      return {};
    }
    
    // Extraer metadata relevante
    const metadata = {};
    pmids.forEach(pmid => {
      if (data.result[pmid]) {
        const item = data.result[pmid];
        metadata[pmid] = {
          pmid: pmid,
          titulo: item.title || '',
          autores: item.authors || [],
          fecha: item.pubdate || '',
          revista: item.source || '',
          link: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`
        };
      }
    });
    
    Logger.log(`Metadata obtenida para ${Object.keys(metadata).length} papers`);
    return metadata;
    
  } catch (e) {
    Logger.log(`ERROR en obtenerMetadata: ${e.message}`);
    return {};
  }
}

/**
 * Obtiene el abstract completo de un paper usando efetch
 * @param {string} pmid - PMID del paper
 * @returns {string} Abstract del paper
 */
function obtenerAbstract(pmid) {
  try {
    // Construir URL para efetch
    const baseUrl = CONFIG.PUBMED_BASE_URL + CONFIG.PUBMED_EFETCH;
    const params = {
      db: CONFIG.PUBMED_DB,
      id: pmid,
      rettype: CONFIG.PUBMED_RETTYPE_ABSTRACT,
      retmode: CONFIG.PUBMED_RETMODE_XML
    };
    
    const url = baseUrl + '?' + Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    
    const respuesta = realizarRequestPubMed(url);
    
    // Extraer abstract del XML
    const abstract = extraerAbstractDeXML(respuesta);
    
    return abstract;
    
  } catch (e) {
    Logger.log(`ERROR en obtenerAbstract para PMID ${pmid}: ${e.message}`);
    return '';
  }
}

/**
 * Extrae el abstract de un XML de PubMed
 * @param {string} xml - XML completo del paper
 * @returns {string} Abstract extraído
 */
function extraerAbstractDeXML(xml) {
  try {
    // Buscar el tag AbstractText
    const abstractMatch = xml.match(/<AbstractText[^>]*>(.*?)<\/AbstractText>/is);
    
    if (abstractMatch) {
      return abstractMatch[1];
    }
    
    // Si no hay AbstractText, buscar Abstract
    const abstractGeneralMatch = xml.match(/<Abstract[^>]*>(.*?)<\/Abstract>/is);
    
    if (abstractGeneralMatch) {
      // Remover todos los tags internos y extraer solo texto
      const contenido = abstractGeneralMatch[1];
      return contenido.replace(/<[^>]*>/g, ' ');
    }
    
    return '';
    
  } catch (e) {
    Logger.log(`ERROR al extraer abstract del XML: ${e.message}`);
    return '';
  }
}

/**
 * Obtiene papers completos para una especialidad
 * @param {string} especialidad - Nombre de la especialidad
 * @param {number} cantidad - Cantidad de papers a obtener
 * @param {Array<string>} pmidsExcluir - PMIDs a excluir (ya existentes)
 * @returns {Array<Object>} Array de papers completos
 */
function obtenerPapersCompletos(especialidad, cantidad, pmidsExcluir = []) {
  try {
    Logger.log(`\n=== Obteniendo ${cantidad} papers de ${especialidad} ===`);
    
    // Construir query
    const query = construirQuery(especialidad);
    Logger.log(`Query: ${query}`);
    
    // Buscar PMIDs
    const pmids = buscarPapers(query, cantidad);
    
    if (pmids.length === 0) {
      Logger.log(`No se encontraron papers para ${especialidad}`);
      return [];
    }
    
    // Filtrar PMIDs excluidos
    const pmidsFiltrados = pmids.filter(pmid => !pmidsExcluir.includes(pmid));
    
    if (pmidsFiltrados.length === 0) {
      Logger.log(`Todos los papers encontrados ya existen en el Sheet`);
      return [];
    }
    
    // Limitar a la cantidad solicitada
    const pmidsSeleccionados = pmidsFiltrados.slice(0, cantidad);
    
    // Obtener metadata
    const metadata = obtenerMetadata(pmidsSeleccionados);
    
    // Obtener abstracts y construir papers completos
    const papers = [];
    
    for (const pmid of pmidsSeleccionados) {
      if (!metadata[pmid]) continue;
      
      const meta = metadata[pmid];
      
      // Obtener abstract
      const abstractCompleto = obtenerAbstract(pmid);
      
      if (!esTextoValido(abstractCompleto)) {
        Logger.log(`Paper ${pmid} sin abstract válido, omitiendo`);
        continue;
      }
      
      // Construir objeto paper
      const paper = {
        fecha: new Date(),
        titulo: normalizarTitulo(meta.titulo),
        resumen: truncarTexto(abstractCompleto, CONFIG.MAX_RESUMEN_LENGTH),
        link: meta.link,
        especialidad: especialidad,
        autor: formatearAutor(meta.autores),
        imagen: CONFIG.UNSPLASH_IMAGES[especialidad] || CONFIG.UNSPLASH_IMAGES['Medicina General'],
        pubmed_id: pmid
      };
      
      papers.push(paper);
      
      Logger.log(`✓ Paper obtenido: ${paper.titulo.substring(0, 60)}...`);
      
      // Si ya tenemos suficientes papers válidos, terminar
      if (papers.length >= cantidad) {
        break;
      }
    }
    
    Logger.log(`Total papers válidos obtenidos: ${papers.length}`);
    return papers;
    
  } catch (e) {
    Logger.log(`ERROR en obtenerPapersCompletos: ${e.message}`);
    return [];
  }
}

/**
 * Obtiene todos los papers diarios según configuración
 * @param {Array<string>} pmidsExcluir - PMIDs ya existentes en Sheet
 * @returns {Array<Object>} Array de todos los papers del día
 */
function obtenerTodosPapersDiarios(pmidsExcluir = []) {
  resetearContadorAPI();
  
  const todosPapers = [];
  
  // Iterar por cada especialidad configurada
  Object.keys(CONFIG.PAPERS_PER_DAY).forEach(especialidad => {
    const cantidad = CONFIG.PAPERS_PER_DAY[especialidad];
    
    const papers = obtenerPapersCompletos(especialidad, cantidad, pmidsExcluir);
    
    if (papers.length > 0) {
      todosPapers.push(...papers);
    }
  });
  
  Logger.log(`\n=== Total de papers obtenidos: ${todosPapers.length} ===`);
  Logger.log(`Total de requests API realizados: ${obtenerContadorAPI()}`);
  
  return todosPapers;
}
