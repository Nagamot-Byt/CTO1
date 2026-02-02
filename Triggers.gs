/**
 * MEDAILY - Configuración de Triggers Automáticos
 * 
 * Gestiona los triggers (disparadores) automáticos para la ejecución diaria.
 */

/**
 * Configura el trigger diario para ejecutar la indexación a las 6 AM
 * 
 * Ejecutar esta función UNA VEZ para configurar la ejecución automática.
 * El trigger se guardará en el proyecto y ejecutará diariamente.
 */
function configurarTriggerDiario() {
  try {
    Logger.log('=== Configurando Trigger Diario ===');
    
    // Primero eliminar triggers existentes para evitar duplicados
    eliminarTriggersExistentes();
    
    // Crear nuevo trigger
    ScriptApp.newTrigger('indexarPapersDiarios')
      .timeBased()
      .atHour(CONFIG.TRIGGER_HOUR)
      .everyDays(1)
      .create();
    
    Logger.log(`✓ Trigger configurado para ejecutar diariamente a las ${CONFIG.TRIGGER_HOUR}:00 AM`);
    Logger.log('La función indexarPapersDiarios() se ejecutará automáticamente');
    Logger.log('\n=== Configuración Completada ===');
    
    // Enviar confirmación por email
    enviarEmailConfirmacionTrigger();
    
  } catch (error) {
    Logger.log(`ERROR al configurar trigger: ${error.message}`);
    throw error;
  }
}

/**
 * Elimina todos los triggers existentes del proyecto
 * Útil para limpiar antes de crear nuevos triggers
 */
function eliminarTriggersExistentes() {
  const triggers = ScriptApp.getProjectTriggers();
  
  if (triggers.length === 0) {
    Logger.log('No hay triggers existentes');
    return;
  }
  
  Logger.log(`Eliminando ${triggers.length} trigger(s) existente(s)...`);
  
  triggers.forEach(trigger => {
    ScriptApp.deleteTrigger(trigger);
    Logger.log(`✓ Trigger eliminado: ${trigger.getHandlerFunction()}`);
  });
  
  Logger.log('Todos los triggers eliminados');
}

/**
 * Lista todos los triggers activos del proyecto
 */
function listarTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  
  Logger.log('=== Triggers Activos ===\n');
  
  if (triggers.length === 0) {
    Logger.log('No hay triggers configurados');
    return;
  }
  
  triggers.forEach((trigger, index) => {
    Logger.log(`${index + 1}. Función: ${trigger.getHandlerFunction()}`);
    Logger.log(`   Tipo: ${trigger.getEventType()}`);
    
    if (trigger.getEventType() === ScriptApp.EventType.CLOCK) {
      const triggerSource = trigger.getTriggerSource();
      Logger.log(`   Source: ${triggerSource}`);
    }
    
    Logger.log('');
  });
  
  Logger.log('======================');
}

/**
 * Envía email de confirmación cuando se configura un trigger
 */
function enviarEmailConfirmacionTrigger() {
  try {
    const asunto = 'MEDAILY - Trigger Diario Configurado';
    
    const cuerpo = `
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
      margin: 20px auto;
      padding: 20px;
      background-color: #f9f9f9;
      border: 1px solid #ddd;
      border-radius: 5px;
    }
    .header {
      background-color: #4285f4;
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 5px;
      margin-bottom: 20px;
    }
    .info-box {
      background-color: white;
      padding: 15px;
      margin: 15px 0;
      border-left: 4px solid #34a853;
    }
    .warning-box {
      background-color: #fff3cd;
      padding: 15px;
      margin: 15px 0;
      border-left: 4px solid #ffc107;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>✅ MEDAILY Configurado</h1>
    </div>
    
    <div class="info-box">
      <h2>Trigger Diario Activado</h2>
      <p>El sistema de indexación automática ha sido configurado exitosamente.</p>
      <p><strong>Horario:</strong> Todos los días a las ${CONFIG.TRIGGER_HOUR}:00 AM</p>
      <p><strong>Función:</strong> indexarPapersDiarios()</p>
    </div>
    
    <div class="info-box">
      <h2>¿Qué sucederá ahora?</h2>
      <ul>
        <li>El sistema buscará automáticamente 4 papers médicos diariamente</li>
        <li>Los papers se indexarán en tu Google Sheet</li>
        <li>Recibirás un email con el resumen de cada indexación</li>
        <li>Los logs se guardarán automáticamente</li>
      </ul>
    </div>
    
    <div class="info-box">
      <h2>Distribución de Papers</h2>
      <ul>
        <li><strong>Medicina General:</strong> 2 papers</li>
        <li><strong>Cardiología:</strong> 1 paper</li>
        <li><strong>Diabetes:</strong> 1 paper</li>
      </ul>
    </div>
    
    <div class="warning-box">
      <h2>⚠️ Importante</h2>
      <ul>
        <li>Verifica que tu Google Sheet (${CONFIG.SHEET_ID}) sea accesible</li>
        <li>Asegúrate de que las hojas PAPERS y LOGS estén inicializadas</li>
        <li>Los papers duplicados se filtrarán automáticamente</li>
        <li>Si no hay papers nuevos, recibirás una notificación</li>
      </ul>
    </div>
    
    <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
      <p><strong>Accede a tu Google Sheet:</strong></p>
      <a href="https://docs.google.com/spreadsheets/d/${CONFIG.SHEET_ID}" 
         style="display: inline-block; padding: 10px 20px; background-color: #4285f4; color: white; text-decoration: none; border-radius: 5px;">
        Ver Google Sheet
      </a>
    </div>
    
    <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #666;">
      <p>Para desactivar el trigger, ejecuta eliminarTriggersExistentes() desde Apps Script</p>
    </div>
  </div>
</body>
</html>
`;
    
    MailApp.sendEmail({
      to: CONFIG.EMAIL,
      subject: asunto,
      htmlBody: cuerpo
    });
    
    Logger.log('✓ Email de confirmación enviado');
    
  } catch (error) {
    Logger.log(`ERROR al enviar email de confirmación: ${error.message}`);
  }
}

/**
 * Configura un trigger de prueba que se ejecuta en 2 minutos
 * Útil para probar que todo funciona antes de configurar el diario
 */
function configurarTriggerPrueba() {
  try {
    Logger.log('=== Configurando Trigger de Prueba ===');
    
    // Calcular tiempo: 2 minutos desde ahora
    const ahora = new Date();
    const tiempoPrueba = new Date(ahora.getTime() + 2 * 60 * 1000);
    
    // Crear trigger temporal
    ScriptApp.newTrigger('indexarPapersDiarios')
      .timeBased()
      .at(tiempoPrueba)
      .create();
    
    Logger.log(`✓ Trigger de prueba configurado para ${tiempoPrueba.toLocaleTimeString()}`);
    Logger.log('La función se ejecutará en 2 minutos');
    Logger.log('Verifica tu email y el Sheet para confirmar que funciona');
    Logger.log('\n⚠️ Este trigger se ejecutará solo UNA VEZ');
    
  } catch (error) {
    Logger.log(`ERROR al configurar trigger de prueba: ${error.message}`);
    throw error;
  }
}

/**
 * Desactiva el trigger diario (mantiene la configuración)
 * Útil para pausar temporalmente la indexación
 */
function desactivarTriggerDiario() {
  try {
    Logger.log('=== Desactivando Trigger Diario ===');
    
    eliminarTriggersExistentes();
    
    Logger.log('✓ Trigger diario desactivado');
    Logger.log('Para reactivarlo, ejecuta configurarTriggerDiario()');
    
  } catch (error) {
    Logger.log(`ERROR al desactivar trigger: ${error.message}`);
    throw error;
  }
}

/**
 * Función para manejar errores de triggers
 * Apps Script llamará automáticamente esta función si un trigger falla
 */
function onTriggerError(e) {
  Logger.log('=== Error en Trigger ===');
  Logger.log(`Mensaje: ${e.message}`);
  Logger.log(`Tipo: ${e.type}`);
  
  try {
    // Registrar error en log
    registrarLog('FAILED', 0, `Trigger error: ${e.message}`, 0);
    
    // Enviar notificación
    const asunto = 'MEDAILY - Error en Trigger Automático';
    const cuerpo = `
<h2>Error en Ejecución Automática</h2>
<p><strong>Mensaje:</strong> ${e.message}</p>
<p><strong>Tipo:</strong> ${e.type}</p>
<p><strong>Timestamp:</strong> ${new Date()}</p>
<p>Revisa los logs en Apps Script para más detalles.</p>
`;
    
    MailApp.sendEmail({
      to: CONFIG.EMAIL,
      subject: asunto,
      htmlBody: cuerpo
    });
    
  } catch (error) {
    Logger.log(`Error al manejar error de trigger: ${error.message}`);
  }
}

/**
 * Verifica el estado de los triggers y envía reporte
 */
function verificarEstadoTriggers() {
  try {
    Logger.log('=== Verificando Estado de Triggers ===\n');
    
    const triggers = ScriptApp.getProjectTriggers();
    
    let reporte = `
<!DOCTYPE html>
<html>
<body style="font-family: Arial, sans-serif; padding: 20px;">
  <h2>Estado de Triggers - MEDAILY</h2>
  <p><strong>Fecha:</strong> ${new Date().toLocaleString()}</p>
`;
    
    if (triggers.length === 0) {
      reporte += `
  <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px;">
    <p>⚠️ No hay triggers configurados</p>
    <p>Ejecuta configurarTriggerDiario() para activar la indexación automática</p>
  </div>
`;
    } else {
      reporte += `<h3>Triggers Activos: ${triggers.length}</h3><ul>`;
      
      triggers.forEach(trigger => {
        reporte += `
  <li>
    <strong>Función:</strong> ${trigger.getHandlerFunction()}<br>
    <strong>Tipo:</strong> ${trigger.getEventType()}
  </li>
`;
      });
      
      reporte += '</ul>';
    }
    
    // Obtener última ejecución del log
    const sheetLogs = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS);
    const lastRow = sheetLogs.getLastRow();
    
    if (lastRow > 1) {
      const ultimaEjecucion = sheetLogs.getRange(lastRow, 1, 1, 5).getValues()[0];
      reporte += `
  <h3>Última Ejecución</h3>
  <ul>
    <li><strong>Timestamp:</strong> ${ultimaEjecucion[0]}</li>
    <li><strong>Status:</strong> ${ultimaEjecucion[1]}</li>
    <li><strong>Papers:</strong> ${ultimaEjecucion[2]}</li>
    <li><strong>Errores:</strong> ${ultimaEjecucion[3] || 'Ninguno'}</li>
  </ul>
`;
    }
    
    reporte += '</body></html>';
    
    // Enviar reporte
    MailApp.sendEmail({
      to: CONFIG.EMAIL,
      subject: 'MEDAILY - Estado de Triggers',
      htmlBody: reporte
    });
    
    Logger.log('✓ Reporte de estado enviado');
    
  } catch (error) {
    Logger.log(`ERROR al verificar estado: ${error.message}`);
  }
}
