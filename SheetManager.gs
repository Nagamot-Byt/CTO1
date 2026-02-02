/**
 * MEDAILY - Gestor de Google Sheets
 * 
 * Maneja todas las operaciones con Google Sheets:
 * - Inicialización de sheets
 * - Inserción de papers
 * - Verificación de duplicados
 * - Gestión de datos
 */

/**
 * Obtiene el spreadsheet configurado
 * @returns {Spreadsheet} Objeto Spreadsheet
 */
function obtenerSpreadsheet() {
  try {
    return SpreadsheetApp.openById(CONFIG.SHEET_ID);
  } catch (e) {
    throw new Error(`No se puede abrir el spreadsheet: ${e.message}`);
  }
}

/**
 * Obtiene o crea una hoja por nombre
 * @param {string} nombreHoja - Nombre de la hoja
 * @returns {Sheet} Objeto Sheet
 */
function obtenerOCrearHoja(nombreHoja) {
  const spreadsheet = obtenerSpreadsheet();
  let sheet = spreadsheet.getSheetByName(nombreHoja);
  
  if (!sheet) {
    Logger.log(`Creando hoja: ${nombreHoja}`);
    sheet = spreadsheet.insertSheet(nombreHoja);
  }
  
  return sheet;
}

/**
 * Inicializa la hoja PAPERS con headers
 */
function inicializarHojaPapers() {
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_PAPERS);
  
  // Verificar si ya tiene headers
  if (sheet.getLastRow() === 0) {
    Logger.log('Inicializando headers de PAPERS');
    sheet.appendRow(CONFIG.PAPERS_HEADERS);
    
    // Formatear headers
    const headerRange = sheet.getRange(1, 1, 1, CONFIG.PAPERS_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#4285f4');
    headerRange.setFontColor('#ffffff');
    
    // Ajustar anchos de columnas
    sheet.setColumnWidth(1, 100); // fecha
    sheet.setColumnWidth(2, 400); // titulo
    sheet.setColumnWidth(3, 500); // resumen
    sheet.setColumnWidth(4, 200); // link
    sheet.setColumnWidth(5, 150); // especialidad
    sheet.setColumnWidth(6, 150); // autor
    sheet.setColumnWidth(7, 200); // imagen
    sheet.setColumnWidth(8, 100); // pubmed_id
    
    // Freeze primera fila
    sheet.setFrozenRows(1);
    
    Logger.log('✓ Hoja PAPERS inicializada');
  } else {
    Logger.log('Hoja PAPERS ya tiene datos');
  }
}

/**
 * Inicializa la hoja LOGS con headers
 */
function inicializarHojaLogs() {
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS);
  
  // Verificar si ya tiene headers
  if (sheet.getLastRow() === 0) {
    Logger.log('Inicializando headers de LOGS');
    sheet.appendRow(CONFIG.LOGS_HEADERS);
    
    // Formatear headers
    const headerRange = sheet.getRange(1, 1, 1, CONFIG.LOGS_HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#34a853');
    headerRange.setFontColor('#ffffff');
    
    // Ajustar anchos de columnas
    sheet.setColumnWidth(1, 180); // timestamp
    sheet.setColumnWidth(2, 100); // status
    sheet.setColumnWidth(3, 120); // papers_count
    sheet.setColumnWidth(4, 400); // errors
    sheet.setColumnWidth(5, 120); // api_requests
    
    // Freeze primera fila
    sheet.setFrozenRows(1);
    
    Logger.log('✓ Hoja LOGS inicializada');
  } else {
    Logger.log('Hoja LOGS ya tiene datos');
  }
}

/**
 * Inicializa todas las hojas necesarias
 * Esta función debe ejecutarse UNA VEZ antes de usar el sistema
 */
function inicializarSheets() {
  try {
    Logger.log('=== Inicializando Google Sheets ===');
    
    validarConfiguracion();
    
    inicializarHojaPapers();
    inicializarHojaLogs();
    
    Logger.log('=== Sheets inicializados correctamente ===');
    
  } catch (e) {
    Logger.log(`ERROR al inicializar sheets: ${e.message}`);
    throw e;
  }
}

/**
 * Obtiene todos los PMIDs existentes en la hoja PAPERS
 * @returns {Array<string>} Array de PMIDs
 */
function obtenerPMIDsExistentes() {
  try {
    const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_PAPERS);
    const lastRow = sheet.getLastRow();
    
    if (lastRow <= 1) {
      return []; // Solo headers o vacío
    }
    
    // Columna 8 es pubmed_id
    const pmidColumn = 8;
    const pmids = sheet.getRange(2, pmidColumn, lastRow - 1, 1).getValues();
    
    // Aplanar y filtrar vacíos
    const pmidsList = pmids.map(row => String(row[0])).filter(pmid => pmid && pmid !== '');
    
    Logger.log(`PMIDs existentes en Sheet: ${pmidsList.length}`);
    return pmidsList;
    
  } catch (e) {
    Logger.log(`ERROR al obtener PMIDs existentes: ${e.message}`);
    return [];
  }
}

/**
 * Verifica si un paper ya existe en el Sheet (por PMID)
 * @param {Sheet} sheet - Hoja de papers
 * @param {string} pmid - PMID a verificar
 * @returns {boolean} True si ya existe
 */
function paperYaExiste(sheet, pmid) {
  if (!pmid) return false;
  
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;
  
  // Columna 8 es pubmed_id
  const pmidColumn = 8;
  const pmids = sheet.getRange(2, pmidColumn, lastRow - 1, 1).getValues();
  
  return pmids.some(row => String(row[0]) === String(pmid));
}

/**
 * Inserta un paper en la hoja PAPERS
 * @param {Object} paper - Objeto paper con todos los campos
 * @returns {boolean} True si se insertó correctamente
 */
function insertarPaper(paper) {
  try {
    const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_PAPERS);
    
    // Verificar duplicado
    if (paperYaExiste(sheet, paper.pubmed_id)) {
      Logger.log(`Paper ${paper.pubmed_id} ya existe, omitiendo`);
      return false;
    }
    
    // Construir fila
    const fila = [
      paper.fecha,
      paper.titulo,
      paper.resumen,
      paper.link,
      paper.especialidad,
      paper.autor,
      paper.imagen,
      paper.pubmed_id
    ];
    
    // Insertar
    sheet.appendRow(fila);
    
    Logger.log(`✓ Paper insertado: ${paper.titulo.substring(0, 50)}...`);
    return true;
    
  } catch (e) {
    Logger.log(`ERROR al insertar paper: ${e.message}`);
    return false;
  }
}

/**
 * Inserta múltiples papers en batch
 * @param {Array<Object>} papers - Array de papers
 * @returns {number} Cantidad de papers insertados
 */
function insertarPapers(papers) {
  if (!papers || papers.length === 0) {
    Logger.log('No hay papers para insertar');
    return 0;
  }
  
  let insertados = 0;
  
  papers.forEach(paper => {
    if (insertarPaper(paper)) {
      insertados++;
    }
  });
  
  Logger.log(`Total papers insertados: ${insertados} de ${papers.length}`);
  return insertados;
}

/**
 * Registra una entrada en el log
 * @param {string} status - SUCCESS o FAILED
 * @param {number} papersCount - Cantidad de papers indexados
 * @param {string} errors - Errores encontrados
 * @param {number} apiRequests - Cantidad de requests API
 */
function registrarLog(status, papersCount, errors, apiRequests) {
  try {
    const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS);
    
    const fila = [
      new Date(),
      status,
      papersCount,
      errors || '',
      apiRequests
    ];
    
    sheet.appendRow(fila);
    
    Logger.log(`✓ Log registrado: ${status}`);
    
  } catch (e) {
    Logger.log(`ERROR al registrar log: ${e.message}`);
  }
}

/**
 * Obtiene estadísticas del Sheet PAPERS
 * @returns {Object} Objeto con estadísticas
 */
function obtenerEstadisticas() {
  try {
    const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_PAPERS);
    const lastRow = sheet.getLastRow();
    
    if (lastRow <= 1) {
      return {
        total: 0,
        porEspecialidad: {}
      };
    }
    
    // Obtener todas las especialidades (columna 5)
    const especialidades = sheet.getRange(2, 5, lastRow - 1, 1).getValues();
    
    const stats = {
      total: lastRow - 1,
      porEspecialidad: {}
    };
    
    especialidades.forEach(row => {
      const esp = row[0];
      if (esp) {
        stats.porEspecialidad[esp] = (stats.porEspecialidad[esp] || 0) + 1;
      }
    });
    
    return stats;
    
  } catch (e) {
    Logger.log(`ERROR al obtener estadísticas: ${e.message}`);
    return { total: 0, porEspecialidad: {} };
  }
}

/**
 * Limpia papers duplicados del Sheet (por PMID)
 * NOTA: Ejecutar solo si hay problemas de duplicación
 */
function limpiarDuplicados() {
  try {
    Logger.log('=== Limpiando duplicados ===');
    
    const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_PAPERS);
    const lastRow = sheet.getLastRow();
    
    if (lastRow <= 1) {
      Logger.log('No hay datos para limpiar');
      return;
    }
    
    // Obtener todos los datos
    const datos = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
    
    // Crear mapa de PMIDs únicos
    const pmidsVistos = new Set();
    const filasParaEliminar = [];
    
    datos.forEach((fila, index) => {
      const pmid = String(fila[7]); // Columna 8 (0-indexed = 7)
      
      if (pmidsVistos.has(pmid)) {
        filasParaEliminar.push(index + 2); // +2 porque index es 0-based y hay header
      } else {
        pmidsVistos.add(pmid);
      }
    });
    
    // Eliminar filas duplicadas (de atrás hacia adelante)
    filasParaEliminar.reverse().forEach(rowNum => {
      sheet.deleteRow(rowNum);
    });
    
    Logger.log(`Duplicados eliminados: ${filasParaEliminar.length}`);
    Logger.log('=== Limpieza completada ===');
    
  } catch (e) {
    Logger.log(`ERROR al limpiar duplicados: ${e.message}`);
  }
}
