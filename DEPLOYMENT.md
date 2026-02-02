# 🚀 Guía de Deployment - MEDAILY

Esta guía explica cómo desplegar MEDAILY en diferentes escenarios.

---

## 📋 Tabla de Contenidos

1. [Deployment Básico](#deployment-básico)
2. [Deployment en Google Apps Script](#deployment-en-google-apps-script)
3. [Deployment con CLASP](#deployment-con-clasp)
4. [Deployment para Múltiples Usuarios](#deployment-para-múltiples-usuarios)
5. [Deployment en Producción](#deployment-en-producción)
6. [Rollback](#rollback)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Deployment Básico

### Para un Usuario Individual

Esta es la opción más simple para uso personal.

#### Paso 1: Preparar Google Sheet

```
1. Ir a https://sheets.google.com
2. Crear nuevo spreadsheet: "MEDAILY - Papers"
3. Copiar el ID del URL
```

#### Paso 2: Configurar Apps Script

```
1. En el Sheet: Extensiones → Apps Script
2. Eliminar código de ejemplo
3. Crear archivos .gs y copiar contenido
4. Actualizar Config.gs con tu SHEET_ID y EMAIL
```

#### Paso 3: Inicializar

```javascript
// Ejecutar en orden:
1. probarConfiguracion()
2. inicializarSheets()
3. pruebaIndexacion()
4. configurarTriggerDiario()
```

#### Paso 4: Verificar

```
1. Revisar email de confirmación
2. Ver Google Sheet con papers
3. Verificar hoja LOGS
```

---

## 📦 Deployment en Google Apps Script

### Método Manual (Recomendado para Principiantes)

#### 1. Crear Proyecto

```
1. Ir a https://script.google.com
2. Nuevo proyecto
3. Nombrar: "MEDAILY Script"
```

#### 2. Agregar Archivos

Para cada archivo .gs:

```
File → New → Script file
Nombre: [NombreArchivo] (sin .gs)
Copiar contenido
Guardar
```

Orden recomendado:
1. Config.gs
2. TextUtils.gs
3. PubMedAPI.gs
4. SheetManager.gs
5. Logger.gs
6. Main.gs
7. Triggers.gs

#### 3. Configurar Manifest

```
File → Project properties
Copiar Project key (opcional)
```

Agregar `appsscript.json`:
```json
{
  "timeZone": "America/Mexico_City",
  "dependencies": {},
  "exceptionLogging": "STACKDRIVER",
  "runtimeVersion": "V8",
  "oauthScopes": [
    "https://www.googleapis.com/auth/spreadsheets",
    "https://www.googleapis.com/auth/script.external_request",
    "https://mail.google.com/"
  ]
}
```

#### 4. Autorizar

```
1. Seleccionar función: probarConfiguracion
2. Run
3. Review permissions → Allow
```

---

## 🔧 Deployment con CLASP

CLASP (Command Line Apps Script Projects) permite deployment desde terminal.

### Instalación de CLASP

```bash
# Instalar Node.js primero (si no lo tienes)
# Luego instalar CLASP globalmente
npm install -g @google/clasp

# Login con tu cuenta de Google
clasp login
```

### Crear Proyecto

```bash
# Opción 1: Crear nuevo proyecto
clasp create --type standalone --title "MEDAILY Script"

# Opción 2: Clonar proyecto existente
clasp clone [SCRIPT_ID]
```

### Estructura de Archivos

```
medaily/
├── src/
│   ├── Config.gs
│   ├── TextUtils.gs
│   ├── PubMedAPI.gs
│   ├── SheetManager.gs
│   ├── Logger.gs
│   ├── Main.gs
│   └── Triggers.gs
├── appsscript.json
└── .clasp.json
```

### Configurar .clasp.json

```json
{
  "scriptId": "TU_SCRIPT_ID_AQUI",
  "rootDir": "./src"
}
```

### Deploy Commands

```bash
# Push archivos a Apps Script
clasp push

# Pull archivos desde Apps Script
clasp pull

# Abrir proyecto en browser
clasp open

# Ver logs
clasp logs

# Crear versión
clasp version "Version 1.0.0"

# Deploy como Web App (opcional)
clasp deploy --description "Production v1.0.0"
```

### Workflow con CLASP

```bash
# 1. Hacer cambios locales
vim src/Config.gs

# 2. Push a Apps Script
clasp push

# 3. Verificar
clasp open
# Ejecutar probarConfiguracion() en el editor

# 4. Si funciona, crear versión
clasp version "v1.0.1"
```

---

## 👥 Deployment para Múltiples Usuarios

### Opción 1: Template Deployment

#### Crear Template

1. Configurar una instancia completa y funcional
2. Crear documento de instrucciones
3. Compartir código vía GitHub

#### Usuarios Finales

Cada usuario debe:
1. Crear su propio Google Sheet
2. Copiar el código a su Apps Script
3. Configurar su SHEET_ID y EMAIL
4. Ejecutar inicialización

### Opción 2: Add-on (Avanzado)

Convertir MEDAILY en un Google Workspace Add-on.

#### Requisitos

- Cuenta de Google Cloud Platform
- OAuth consent screen configurado
- Publicación en Google Workspace Marketplace

#### Pasos

```
1. Crear proyecto GCP
2. Habilitar Apps Script API
3. Configurar OAuth consent screen
4. Modificar código para multi-tenant
5. Publicar add-on
6. Esperar aprobación de Google
```

**Nota**: Este proceso puede tomar semanas y requiere conocimientos avanzados.

### Opción 3: Distribución Standalone

Crear instalador automatizado.

```javascript
/**
 * Función de instalación para nuevos usuarios
 */
function instalarMEDAILY() {
  // 1. Pedir SHEET_ID
  const ui = SpreadsheetApp.getUi();
  const sheetIdResponse = ui.prompt(
    'Configuración',
    'Ingresa el ID de tu Google Sheet:',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (sheetIdResponse.getSelectedButton() != ui.Button.OK) {
    return;
  }
  
  const sheetId = sheetIdResponse.getResponseText();
  
  // 2. Pedir EMAIL
  const emailResponse = ui.prompt(
    'Configuración',
    'Ingresa tu email:',
    ui.ButtonSet.OK_CANCEL
  );
  
  if (emailResponse.getSelectedButton() != ui.Button.OK) {
    return;
  }
  
  const email = emailResponse.getResponseText();
  
  // 3. Actualizar CONFIG (requiere modificar CONFIG a ser modificable)
  // ... código de actualización ...
  
  // 4. Inicializar
  inicializarSheets();
  
  // 5. Configurar trigger
  configurarTriggerDiario();
  
  ui.alert('¡Instalación completada!');
}
```

---

## 🏭 Deployment en Producción

### Checklist Pre-Deployment

- [ ] Código revisado y testeado
- [ ] Configuración validada
- [ ] Tests manuales completados
- [ ] Documentación actualizada
- [ ] Backup del Sheet actual
- [ ] Email de notificación configurado

### Proceso de Deployment

#### 1. Crear Versión

```javascript
// En comentarios del código
/**
 * MEDAILY v1.0.0
 * Fecha: 2024-02-02
 * Cambios: Versión inicial
 */
```

Apps Script:
```
File → Manage versions
New version: "v1.0.0 - Versión inicial"
Save
```

#### 2. Backup

```javascript
// Función de backup
function crearBackup() {
  const ss = obtenerSpreadsheet();
  const backup = ss.copy(`MEDAILY Backup - ${new Date().toISOString()}`);
  Logger.log(`Backup creado: ${backup.getId()}`);
}
```

#### 3. Deploy

```bash
# Con CLASP
clasp push
clasp version "Production v1.0.0"
clasp deploy -d "Production deployment"
```

#### 4. Smoke Testing

```javascript
// Ejecutar tests post-deployment
probarConfiguracion()
pruebaIndexacion()
listarTriggers()
verificarEstadoTriggers()
```

#### 5. Monitoreo

```javascript
// Verificar logs diarios
function verificarEjecucionesDiarias() {
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS);
  const lastRow = sheet.getLastRow();
  
  // Últimas 7 ejecuciones
  const logs = sheet.getRange(lastRow - 6, 1, 7, 5).getValues();
  
  logs.forEach(log => {
    Logger.log(`${log[0]}: ${log[1]} - ${log[2]} papers`);
  });
}
```

### Estrategia de Rollback

#### Si algo sale mal:

1. **Inmediato**: Desactivar trigger
```javascript
desactivarTriggerDiario()
```

2. **Rollback de código**:
```
File → Manage versions
Revert to: [versión anterior]
```

3. **Rollback de datos**:
```javascript
// Restaurar desde backup
function restaurarDesdeBackup(backupSheetId) {
  const backup = SpreadsheetApp.openById(backupSheetId);
  const current = obtenerSpreadsheet();
  
  // Copiar datos de PAPERS
  const papersBackup = backup.getSheetByName('PAPERS');
  const papersCurrent = current.getSheetByName('PAPERS');
  
  papersBackup.copyTo(current);
  
  Logger.log('Datos restaurados desde backup');
}
```

4. **Notificar**:
```javascript
enviarEmailError(new Error('Rollback realizado por [razón]'))
```

---

## 🔄 Actualización de Versión Existente

### Minor Update (1.0.0 → 1.1.0)

Para agregar nuevas features sin romper lo existente:

```
1. Hacer cambios en archivos locales
2. Testear exhaustivamente
3. Actualizar CHANGELOG.md
4. Push a Apps Script
5. Verificar que funcione
6. No requiere reconfiguración de trigger
```

### Major Update (1.0.0 → 2.0.0)

Para cambios que rompen compatibilidad:

```
1. Crear backup completo
2. Notificar a usuarios
3. Hacer cambios
4. Actualizar documentación
5. Migración de datos (si necesario)
6. Push y verificar
7. Puede requerir reconfigurar triggers
```

### Patch Update (1.0.0 → 1.0.1)

Para bug fixes:

```
1. Corregir bug
2. Testear
3. Actualizar CHANGELOG.md
4. Push
5. Verificar
```

---

## 🐛 Troubleshooting Deployment

### Error: "Authorization required"

**Solución**:
```
1. Run → probarConfiguracion
2. Review permissions
3. Allow
```

### Error: "Cannot read property 'getRange' of null"

**Causa**: SHEET_ID incorrecto

**Solución**:
```javascript
// Verificar SHEET_ID
Logger.log(CONFIG.SHEET_ID)
// Actualizar en Config.gs
```

### Error: "Service invoked too many times"

**Causa**: Exceso de requests

**Solución**:
```javascript
// Aumentar delay en Config.gs
API_DELAY_MS: 1000  // De 500 a 1000
```

### Trigger no se ejecuta

**Verificar**:
```javascript
listarTriggers()
// Si no hay triggers:
configurarTriggerDiario()
```

### Emails no llegan

**Verificar**:
```
1. Email en spam
2. Email correcto en Config.gs
3. MailApp tiene permisos
4. Quotas de Gmail no excedidas
```

---

## 📊 Monitoreo Post-Deployment

### Dashboard de Monitoreo

```javascript
function dashboardProduccion() {
  Logger.log('=== MEDAILY PRODUCTION DASHBOARD ===\n')
  
  // 1. Estado de triggers
  const triggers = ScriptApp.getProjectTriggers()
  Logger.log(`Triggers activos: ${triggers.length}`)
  
  // 2. Últimas ejecuciones
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS)
  const lastRow = sheet.getLastRow()
  
  if (lastRow > 1) {
    const ultimas = sheet.getRange(lastRow - 6, 1, 7, 5).getValues()
    Logger.log('\nÚltimas 7 ejecuciones:')
    ultimas.forEach(log => {
      Logger.log(`  ${log[0]} - ${log[1]} - ${log[2]} papers`)
    })
  }
  
  // 3. Estadísticas generales
  const stats = obtenerEstadisticas()
  Logger.log(`\nTotal papers: ${stats.total}`)
  Logger.log('Por especialidad:')
  Object.keys(stats.porEspecialidad).forEach(esp => {
    Logger.log(`  ${esp}: ${stats.porEspecialidad[esp]}`)
  })
  
  // 4. Health check
  Logger.log('\nHealth Check:')
  try {
    validarConfiguracion()
    Logger.log('  ✓ Configuración: OK')
  } catch(e) {
    Logger.log(`  ✗ Configuración: ${e.message}`)
  }
  
  // 5. Tasa de éxito últimos 7 días
  if (lastRow > 1) {
    const ultimas = sheet.getRange(lastRow - 6, 2, 7, 1).getValues()
    const exitosas = ultimas.filter(row => row[0] === 'SUCCESS').length
    const tasa = (exitosas / 7 * 100).toFixed(1)
    Logger.log(`  Tasa de éxito: ${tasa}%`)
  }
}
```

### Alertas Automáticas

```javascript
function verificarSaludDelSistema() {
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS)
  const lastRow = sheet.getLastRow()
  
  if (lastRow < 2) {
    enviarAlerta('Sin ejecuciones registradas')
    return
  }
  
  const ultima = sheet.getRange(lastRow, 1, 1, 5).getValues()[0]
  const timestamp = new Date(ultima[0])
  const horasDesdeUltima = (new Date() - timestamp) / 1000 / 60 / 60
  
  // Alerta si no se ejecutó en las últimas 30 horas
  if (horasDesdeUltima > 30) {
    enviarAlerta(`Sistema no se ejecuta hace ${horasDesdeUltima.toFixed(1)} horas`)
  }
  
  // Alerta si última ejecución falló
  if (ultima[1] === 'FAILED') {
    enviarAlerta(`Última ejecución falló: ${ultima[3]}`)
  }
}

function enviarAlerta(mensaje) {
  MailApp.sendEmail({
    to: CONFIG.EMAIL,
    subject: '🚨 MEDAILY - ALERTA',
    body: `ALERTA: ${mensaje}\n\nRevisa el sistema lo antes posible.`
  })
}

// Configurar trigger para verificación diaria
function configurarTriggerVerificacion() {
  ScriptApp.newTrigger('verificarSaludDelSistema')
    .timeBased()
    .everyDays(1)
    .atHour(12)
    .create()
}
```

---

## 🎯 Checklist Final de Deployment

### Pre-Deployment
- [ ] Código revisado
- [ ] Tests ejecutados
- [ ] Documentación actualizada
- [ ] CHANGELOG.md actualizado
- [ ] Backup creado
- [ ] Configuración verificada

### Deployment
- [ ] Código pusheado a Apps Script
- [ ] Versión creada
- [ ] Permisos autorizados
- [ ] Sheets inicializados
- [ ] Trigger configurado

### Post-Deployment
- [ ] Smoke tests ejecutados
- [ ] Primer ejecución exitosa
- [ ] Email recibido
- [ ] Logs verificados
- [ ] Dashboard monitoreado
- [ ] Alertas configuradas

### Mantenimiento Continuo
- [ ] Verificar logs semanalmente
- [ ] Revisar emails diarios
- [ ] Monitorear health check
- [ ] Actualizar cuando necesario
- [ ] Mantener documentación

---

¡Tu deployment de MEDAILY está completo! 🎉

Para soporte adicional, consulta:
- `FAQ.md` - Preguntas frecuentes
- `TROUBLESHOOTING.md` - Guía de solución de problemas
- GitHub Issues - Reportar bugs
