/**
 * MEDAILY - Sistema de Logging y Notificaciones
 * 
 * Maneja el logging de eventos y envío de emails de notificación.
 */

/**
 * Array para acumular mensajes de log personalizados
 */
let CUSTOM_LOG_MESSAGES = [];

/**
 * Resetea los mensajes de log personalizados
 */
function resetearLogPersonalizado() {
  CUSTOM_LOG_MESSAGES = [];
}

/**
 * Agrega un mensaje al log personalizado
 * @param {string} mensaje - Mensaje a agregar
 */
function agregarLogPersonalizado(mensaje) {
  const timestamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm:ss');
  CUSTOM_LOG_MESSAGES.push(`[${timestamp}] ${mensaje}`);
  Logger.log(mensaje);
}

/**
 * Obtiene todos los mensajes del log personalizado
 * @returns {Array<string>} Array de mensajes
 */
function obtenerLogPersonalizado() {
  return CUSTOM_LOG_MESSAGES;
}

/**
 * Envía email de notificación con resumen de indexación
 * @param {Object} resultado - Objeto con resultado de la indexación
 */
function enviarNotificacionEmail(resultado) {
  try {
    const {
      exito,
      papersInsertados,
      papers,
      errores,
      apiRequests,
      timestamp
    } = resultado;
    
    // Construir asunto
    const asunto = exito 
      ? `${CONFIG.EMAIL_SUBJECT} - ${papersInsertados} papers indexados`
      : `${CONFIG.EMAIL_SUBJECT} - ERROR`;
    
    // Construir cuerpo del email
    let cuerpo = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background-color: ${exito ? '#34a853' : '#ea4335'};
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 5px 5px 0 0;
    }
    .content {
      background-color: #f9f9f9;
      padding: 20px;
      border: 1px solid #ddd;
      border-top: none;
      border-radius: 0 0 5px 5px;
    }
    .stats {
      background-color: white;
      padding: 15px;
      margin: 10px 0;
      border-left: 4px solid #4285f4;
    }
    .paper {
      background-color: white;
      padding: 15px;
      margin: 10px 0;
      border-radius: 5px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .paper-title {
      font-weight: bold;
      color: #1a73e8;
      margin-bottom: 5px;
    }
    .paper-meta {
      font-size: 12px;
      color: #666;
    }
    .error {
      background-color: #fce8e6;
      color: #c5221f;
      padding: 10px;
      border-radius: 5px;
      margin: 10px 0;
    }
    .footer {
      text-align: center;
      margin-top: 20px;
      font-size: 12px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📊 MEDAILY - Reporte de Indexación</h1>
    </div>
    <div class="content">
      <div class="stats">
        <h2>Resumen de Ejecución</h2>
        <p><strong>Estado:</strong> ${exito ? '✅ EXITOSO' : '❌ FALLIDO'}</p>
        <p><strong>Papers indexados:</strong> ${papersInsertados}</p>
        <p><strong>Requests API:</strong> ${apiRequests}</p>
        <p><strong>Timestamp:</strong> ${Utilities.formatDate(timestamp, Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm:ss')}</p>
      </div>
`;

    if (exito && papers && papers.length > 0) {
      cuerpo += `
      <h2>Papers Indexados</h2>
`;
      
      papers.forEach(paper => {
        cuerpo += `
      <div class="paper">
        <div class="paper-title">${paper.titulo}</div>
        <div class="paper-meta">
          <strong>Especialidad:</strong> ${paper.especialidad} | 
          <strong>Autor:</strong> ${paper.autor} | 
          <strong>PMID:</strong> ${paper.pubmed_id}
        </div>
        <p style="font-size: 13px; margin-top: 10px;">${paper.resumen}</p>
        <a href="${paper.link}" style="color: #1a73e8;">Ver en PubMed →</a>
      </div>
`;
      });
    }
    
    if (errores && errores.length > 0) {
      cuerpo += `
      <h2>Errores Encontrados</h2>
`;
      errores.forEach(error => {
        cuerpo += `
      <div class="error">${error}</div>
`;
      });
    }
    
    // Agregar logs si existen
    const logs = obtenerLogPersonalizado();
    if (logs.length > 0) {
      cuerpo += `
      <h2>Log de Ejecución</h2>
      <div style="background-color: #f5f5f5; padding: 10px; font-family: monospace; font-size: 11px; max-height: 300px; overflow-y: auto;">
`;
      logs.forEach(log => {
        cuerpo += `${log}<br>`;
      });
      cuerpo += `
      </div>
`;
    }
    
    cuerpo += `
      <div class="footer">
        <p>Este es un mensaje automático de MEDAILY</p>
        <p>Para ver todos los papers, accede a tu <a href="https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}">Google Sheet</a></p>
      </div>
    </div>
  </div>
</body>
</html>
`;
    
    // Enviar email
    MailApp.sendEmail({
      to: CONFIG.EMAIL,
      subject: asunto,
      htmlBody: cuerpo
    });
    
    Logger.log('✓ Email de notificación enviado');
    
  } catch (e) {
    Logger.log(`ERROR al enviar email: ${e.message}`);
  }
}

/**
 * Envía email de error crítico
 * @param {Error} error - Error ocurrido
 */
function enviarEmailError(error) {
  try {
    const asunto = `${CONFIG.EMAIL_SUBJECT} - ERROR CRÍTICO`;
    
    const cuerpo = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; }
    .error-container {
      max-width: 600px;
      margin: 20px auto;
      padding: 20px;
      background-color: #fce8e6;
      border: 2px solid #c5221f;
      border-radius: 5px;
    }
    .error-title {
      color: #c5221f;
      font-size: 20px;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="error-container">
    <div class="error-title">⚠️ Error Crítico en MEDAILY</div>
    <p><strong>Mensaje:</strong> ${error.message}</p>
    <p><strong>Timestamp:</strong> ${new Date().toString()}</p>
    <p><strong>Stack:</strong></p>
    <pre>${error.stack || 'No disponible'}</pre>
  </div>
</body>
</html>
`;
    
    MailApp.sendEmail({
      to: CONFIG.EMAIL,
      subject: asunto,
      htmlBody: cuerpo
    });
    
    Logger.log('Email de error enviado');
    
  } catch (e) {
    Logger.log(`ERROR al enviar email de error: ${e.message}`);
  }
}

/**
 * Formatea un resumen de papers para logging
 * @param {Array<Object>} papers - Array de papers
 * @returns {string} Resumen formateado
 */
function formatearResumenPapers(papers) {
  if (!papers || papers.length === 0) {
    return 'No hay papers';
  }
  
  let resumen = `Total: ${papers.length}\n`;
  
  papers.forEach((paper, index) => {
    resumen += `${index + 1}. [${paper.especialidad}] ${paper.titulo.substring(0, 60)}... (PMID: ${paper.pubmed_id})\n`;
  });
  
  return resumen;
}

/**
 * Crea un objeto de resultado para logging y notificación
 * @param {boolean} exito - Si la ejecución fue exitosa
 * @param {number} papersInsertados - Cantidad de papers insertados
 * @param {Array<Object>} papers - Array de papers
 * @param {Array<string>} errores - Array de errores
 * @param {number} apiRequests - Cantidad de requests API
 * @returns {Object} Objeto de resultado
 */
function crearResultado(exito, papersInsertados, papers, errores, apiRequests) {
  return {
    exito: exito,
    papersInsertados: papersInsertados,
    papers: papers,
    errores: errores,
    apiRequests: apiRequests,
    timestamp: new Date()
  };
}
