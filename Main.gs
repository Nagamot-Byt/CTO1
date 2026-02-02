/**
 * MEDAILY - Función Principal de Indexación
 * 
 * Orquesta todo el proceso de indexación diaria de papers.
 * Esta es la función que debe ejecutarse diariamente vía trigger.
 */

/**
 * Función principal que ejecuta la indexación diaria de papers
 * 
 * Esta función:
 * 1. Valida la configuración
 * 2. Obtiene PMIDs existentes para evitar duplicados
 * 3. Busca y procesa papers de PubMed
 * 4. Inserta papers en Google Sheets
 * 5. Registra log de ejecución
 * 6. Envía notificación por email
 */
function indexarPapersDiarios() {
  const tiempoInicio = new Date();
  resetearLogPersonalizado();
  
  agregarLogPersonalizado('========================================');
  agregarLogPersonalizado('MEDAILY - Indexación Diaria de Papers');
  agregarLogPersonalizado('========================================');
  
  let resultado;
  
  try {
    // 1. Validar configuración
    agregarLogPersonalizado('Validando configuración...');
    validarConfiguracion();
    agregarLogPersonalizado('✓ Configuración válida');
    
    // 2. Obtener PMIDs existentes
    agregarLogPersonalizado('Obteniendo PMIDs existentes para evitar duplicados...');
    const pmidsExistentes = obtenerPMIDsExistentes();
    agregarLogPersonalizado(`✓ ${pmidsExistentes.length} PMIDs en base de datos`);
    
    // 3. Obtener papers de PubMed
    agregarLogPersonalizado('Iniciando búsqueda en PubMed...');
    const papers = obtenerTodosPapersDiarios(pmidsExistentes);
    
    if (papers.length === 0) {
      agregarLogPersonalizado('⚠️ No se encontraron papers nuevos');
      
      resultado = crearResultado(
        true,
        0,
        [],
        ['No se encontraron papers nuevos que cumplan los criterios'],
        obtenerContadorAPI()
      );
      
      registrarLog('SUCCESS', 0, 'No se encontraron papers nuevos', obtenerContadorAPI());
      enviarNotificacionEmail(resultado);
      
      return;
    }
    
    agregarLogPersonalizado(`✓ ${papers.length} papers obtenidos de PubMed`);
    agregarLogPersonalizado('\nDetalle de papers:');
    papers.forEach((paper, index) => {
      agregarLogPersonalizado(`  ${index + 1}. [${paper.especialidad}] ${paper.titulo.substring(0, 60)}...`);
    });
    
    // 4. Insertar papers en Google Sheets
    agregarLogPersonalizado('\nInsertando papers en Google Sheets...');
    const papersInsertados = insertarPapers(papers);
    
    if (papersInsertados === 0) {
      agregarLogPersonalizado('⚠️ No se insertó ningún paper (posibles duplicados)');
      
      resultado = crearResultado(
        true,
        0,
        [],
        ['Todos los papers encontrados ya existían en la base de datos'],
        obtenerContadorAPI()
      );
      
      registrarLog('SUCCESS', 0, 'Papers duplicados, no se insertó nada', obtenerContadorAPI());
      enviarNotificacionEmail(resultado);
      
      return;
    }
    
    agregarLogPersonalizado(`✓ ${papersInsertados} papers insertados exitosamente`);
    
    // 5. Obtener estadísticas
    const stats = obtenerEstadisticas();
    agregarLogPersonalizado('\nEstadísticas del Sheet:');
    agregarLogPersonalizado(`  Total de papers en BD: ${stats.total}`);
    Object.keys(stats.porEspecialidad).forEach(esp => {
      agregarLogPersonalizado(`  ${esp}: ${stats.porEspecialidad[esp]}`);
    });
    
    // 6. Registrar log exitoso
    registrarLog('SUCCESS', papersInsertados, '', obtenerContadorAPI());
    
    // 7. Crear resultado y enviar notificación
    resultado = crearResultado(
      true,
      papersInsertados,
      papers.slice(0, papersInsertados),
      [],
      obtenerContadorAPI()
    );
    
    enviarNotificacionEmail(resultado);
    
    const tiempoFin = new Date();
    const duracion = (tiempoFin - tiempoInicio) / 1000;
    
    agregarLogPersonalizado(`\n✓ Indexación completada en ${duracion.toFixed(2)} segundos`);
    agregarLogPersonalizado('========================================');
    
  } catch (error) {
    // Manejo de errores
    agregarLogPersonalizado(`\n❌ ERROR CRÍTICO: ${error.message}`);
    agregarLogPersonalizado(`Stack: ${error.stack}`);
    
    // Registrar log de error
    registrarLog('FAILED', 0, error.message, obtenerContadorAPI());
    
    // Enviar email de error
    enviarEmailError(error);
    
    // Re-lanzar el error para que quede registrado en los logs de Apps Script
    throw error;
  }
}

/**
 * Función de prueba para verificar la configuración
 * Ejecutar ANTES de configurar el trigger
 */
function probarConfiguracion() {
  try {
    Logger.log('=== Probando Configuración ===');
    
    // Validar configuración
    validarConfiguracion();
    Logger.log('✓ Configuración válida');
    
    // Verificar acceso a Sheets
    const spreadsheet = obtenerSpreadsheet();
    Logger.log(`✓ Spreadsheet accesible: ${spreadsheet.getName()}`);
    
    // Verificar que las hojas existen
    const sheetPapers = spreadsheet.getSheetByName(CONFIG.SHEET_NAME_PAPERS);
    const sheetLogs = spreadsheet.getSheetByName(CONFIG.SHEET_NAME_LOGS);
    
    if (!sheetPapers) {
      Logger.log('⚠️ Hoja PAPERS no existe. Ejecuta inicializarSheets() primero');
    } else {
      Logger.log(`✓ Hoja PAPERS existe con ${sheetPapers.getLastRow()} filas`);
    }
    
    if (!sheetLogs) {
      Logger.log('⚠️ Hoja LOGS no existe. Ejecuta inicializarSheets() primero');
    } else {
      Logger.log(`✓ Hoja LOGS existe con ${sheetLogs.getLastRow()} filas`);
    }
    
    // Probar una búsqueda simple en PubMed
    Logger.log('\nProbando conexión a PubMed...');
    const queryPrueba = construirQuery('Medicina General');
    Logger.log(`Query de prueba: ${queryPrueba.substring(0, 100)}...`);
    
    const pmids = buscarPapers(queryPrueba, 1);
    if (pmids.length > 0) {
      Logger.log(`✓ PubMed respondió correctamente. PMID de prueba: ${pmids[0]}`);
    } else {
      Logger.log('⚠️ PubMed no retornó resultados (puede ser normal)');
    }
    
    Logger.log('\n=== Configuración OK ===');
    Logger.log('Puedes ejecutar indexarPapersDiarios() para una prueba completa');
    
  } catch (error) {
    Logger.log(`\n❌ ERROR: ${error.message}`);
    Logger.log('Revisa la configuración en Config.gs');
  }
}

/**
 * Función para ejecutar una indexación de prueba con logging detallado
 */
function pruebaIndexacion() {
  try {
    Logger.log('=== PRUEBA DE INDEXACIÓN ===\n');
    
    // Ejecutar indexación
    indexarPapersDiarios();
    
    // Mostrar logs personalizados
    Logger.log('\n=== LOG COMPLETO ===');
    obtenerLogPersonalizado().forEach(msg => Logger.log(msg));
    
  } catch (error) {
    Logger.log(`\n❌ ERROR EN PRUEBA: ${error.message}`);
  }
}

/**
 * Función auxiliar para obtener un solo paper de prueba
 * Útil para debugging
 */
function obtenerPaperPrueba() {
  try {
    Logger.log('=== Obteniendo Paper de Prueba ===\n');
    
    const query = construirQuery('Medicina General');
    Logger.log(`Query: ${query}\n`);
    
    const pmids = buscarPapers(query, 1);
    
    if (pmids.length === 0) {
      Logger.log('No se encontraron papers');
      return;
    }
    
    Logger.log(`PMID encontrado: ${pmids[0]}`);
    
    const metadata = obtenerMetadata([pmids[0]]);
    Logger.log(`Metadata:\n${JSON.stringify(metadata, null, 2)}`);
    
    const abstract = obtenerAbstract(pmids[0]);
    Logger.log(`\nAbstract:\n${abstract.substring(0, 500)}...`);
    
    const abstractTruncado = truncarTexto(abstract, CONFIG.MAX_RESUMEN_LENGTH);
    Logger.log(`\nAbstract truncado (${abstractTruncado.length} chars):\n${abstractTruncado}`);
    
  } catch (error) {
    Logger.log(`ERROR: ${error.message}`);
  }
}

/**
 * Función para limpiar todos los datos (USAR CON PRECAUCIÓN)
 * Solo para desarrollo/testing
 */
function limpiarTodosDatos() {
  const respuesta = Browser.msgBox(
    'ADVERTENCIA',
    '¿Estás seguro de que quieres eliminar TODOS los datos de papers y logs?',
    Browser.Buttons.YES_NO
  );
  
  if (respuesta === 'yes') {
    try {
      const spreadsheet = obtenerSpreadsheet();
      
      // Limpiar PAPERS (mantener headers)
      const sheetPapers = spreadsheet.getSheetByName(CONFIG.SHEET_NAME_PAPERS);
      if (sheetPapers && sheetPapers.getLastRow() > 1) {
        sheetPapers.deleteRows(2, sheetPapers.getLastRow() - 1);
        Logger.log('✓ Datos de PAPERS eliminados');
      }
      
      // Limpiar LOGS (mantener headers)
      const sheetLogs = spreadsheet.getSheetByName(CONFIG.SHEET_NAME_LOGS);
      if (sheetLogs && sheetLogs.getLastRow() > 1) {
        sheetLogs.deleteRows(2, sheetLogs.getLastRow() - 1);
        Logger.log('✓ Datos de LOGS eliminados');
      }
      
      Logger.log('=== Limpieza completada ===');
      
    } catch (error) {
      Logger.log(`ERROR: ${error.message}`);
    }
  } else {
    Logger.log('Operación cancelada');
  }
}
