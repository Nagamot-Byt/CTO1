# 📚 Ejemplos de Uso - MEDAILY

Este documento contiene ejemplos prácticos de cómo usar las diferentes funciones del sistema.

---

## 🔍 Funciones de Diagnóstico

### Probar la Configuración

```javascript
// Verifica que todo esté configurado correctamente
probarConfiguracion()
```

**Qué hace:**
- Valida SHEET_ID y EMAIL
- Verifica acceso a Google Sheets
- Prueba conexión con PubMed
- Muestra estado de las hojas

**Cuándo usar:** Después de la instalación inicial o cuando cambias configuración

---

### Obtener un Paper de Prueba

```javascript
// Obtiene y muestra un paper completo con todos sus datos
obtenerPaperPrueba()
```

**Qué hace:**
- Busca un paper en PubMed
- Obtiene metadata y abstract
- Muestra el proceso de truncamiento
- Útil para entender el flujo

**Cuándo usar:** Para debugging o entender cómo se procesan los papers

---

## 📊 Funciones de Datos

### Ver Estadísticas

```javascript
// Muestra estadísticas del Sheet
const stats = obtenerEstadisticas()
Logger.log(stats)

// Salida ejemplo:
// {
//   total: 120,
//   porEspecialidad: {
//     'Medicina General': 60,
//     'Cardiología': 30,
//     'Diabetes': 30
//   }
// }
```

**Cuándo usar:** Para ver cuántos papers tienes indexados

---

### Ver PMIDs Existentes

```javascript
// Lista todos los PMIDs en tu base de datos
const pmids = obtenerPMIDsExistentes()
Logger.log(`Total PMIDs: ${pmids.length}`)
Logger.log(pmids)
```

**Cuándo usar:** Para verificar qué papers tienes o buscar un PMID específico

---

## 🧹 Funciones de Limpieza

### Limpiar Duplicados

```javascript
// Elimina papers duplicados (mismo PMID)
limpiarDuplicados()
```

**Qué hace:**
- Escanea toda la hoja PAPERS
- Identifica duplicados por PMID
- Elimina las filas duplicadas
- Mantiene solo la primera ocurrencia

**Cuándo usar:** Si por algún error se insertaron duplicados

**⚠️ PRECAUCIÓN:** Esta operación es irreversible

---

### Limpiar Todos los Datos

```javascript
// ELIMINA TODOS los papers y logs
limpiarTodosDatos()
```

**Qué hace:**
- Pide confirmación
- Elimina todos los datos de PAPERS
- Elimina todos los datos de LOGS
- Mantiene los headers

**Cuándo usar:** Solo para testing o empezar de cero

**⚠️ MUY PELIGROSO:** Borra todo, usar con extrema precaución

---

## ⚙️ Funciones de Triggers

### Configurar Trigger Diario

```javascript
// Configura ejecución automática diaria a las 6 AM
configurarTriggerDiario()
```

**Qué hace:**
- Elimina triggers existentes (evita duplicados)
- Crea nuevo trigger para las 6 AM
- Envía email de confirmación

**Cuándo usar:** Una vez después de la instalación

---

### Configurar Trigger de Prueba

```javascript
// Ejecuta el script en 2 minutos (para pruebas)
configurarTriggerPrueba()
```

**Qué hace:**
- Crea trigger temporal que se ejecuta en 2 minutos
- Se ejecuta solo UNA vez
- Útil para probar sin esperar al día siguiente

**Cuándo usar:** Para probar que el trigger funciona correctamente

---

### Listar Triggers Activos

```javascript
// Muestra todos los triggers configurados
listarTriggers()

// Salida ejemplo:
// === Triggers Activos ===
// 
// 1. Función: indexarPapersDiarios
//    Tipo: CLOCK
//    Source: TRIGGERS
```

**Cuándo usar:** Para verificar qué triggers están activos

---

### Desactivar Trigger

```javascript
// Desactiva la ejecución automática
desactivarTriggerDiario()
```

**Qué hace:**
- Elimina todos los triggers
- El sistema NO se ejecutará automáticamente

**Cuándo usar:** 
- Vacaciones
- Mantenimiento
- Pausar temporalmente el sistema

---

### Verificar Estado de Triggers

```javascript
// Envía reporte por email con estado completo
verificarEstadoTriggers()
```

**Qué hace:**
- Lista triggers activos
- Muestra última ejecución
- Envía reporte por email

**Cuándo usar:** Para checkear el estado del sistema remotamente

---

## 🔄 Funciones de Ejecución

### Indexación Diaria (Principal)

```javascript
// Ejecuta el proceso completo de indexación
indexarPapersDiarios()
```

**Qué hace:**
1. Valida configuración
2. Obtiene PMIDs existentes
3. Busca papers en PubMed
4. Filtra duplicados
5. Inserta en Google Sheets
6. Registra log
7. Envía email con reporte

**Cuándo usar:** 
- Ejecución manual
- El trigger la ejecuta automáticamente
- Para forzar una indexación inmediata

---

### Prueba de Indexación con Logs

```javascript
// Ejecuta indexación y muestra log completo
pruebaIndexacion()
```

**Qué hace:**
- Ejecuta indexación completa
- Muestra todos los logs en consola
- Útil para debugging

**Cuándo usar:** Para ver exactamente qué está haciendo el sistema

---

## 🛠️ Funciones de Mantenimiento

### Inicializar Hojas

```javascript
// Crea las hojas PAPERS y LOGS con headers
inicializarSheets()
```

**Qué hace:**
- Crea hoja PAPERS con columnas correctas
- Crea hoja LOGS con columnas correctas
- Formatea headers
- Ajusta anchos de columnas

**Cuándo usar:** 
- Una vez al inicio
- Si borraste las hojas accidentalmente

---

## 🎯 Casos de Uso Comunes

### Caso 1: Primera Instalación

```javascript
// Paso 1: Verificar configuración
probarConfiguracion()

// Paso 2: Crear hojas
inicializarSheets()

// Paso 3: Prueba manual
pruebaIndexacion()

// Paso 4: Configurar automático
configurarTriggerDiario()
```

---

### Caso 2: Debugging - No se indexan papers

```javascript
// Paso 1: Verificar configuración
probarConfiguracion()

// Paso 2: Obtener paper de prueba
obtenerPaperPrueba()

// Paso 3: Ver estadísticas
obtenerEstadisticas()

// Paso 4: Ver logs del Sheet
// (abre manualmente la hoja LOGS)

// Paso 5: Probar indexación con logs
pruebaIndexacion()
```

---

### Caso 3: Mantenimiento Mensual

```javascript
// Ver estadísticas
obtenerEstadisticas()

// Verificar triggers
listarTriggers()

// Verificar estado completo
verificarEstadoTriggers()

// Limpiar duplicados (si es necesario)
limpiarDuplicados()
```

---

### Caso 4: Vacaciones - Pausar el Sistema

```javascript
// Antes de irte: Desactivar
desactivarTriggerDiario()

// Al volver: Reactivar
configurarTriggerDiario()
```

---

### Caso 5: Error en Ejecución Automática

```javascript
// Paso 1: Ver último log
// (abre la hoja LOGS, mira última fila)

// Paso 2: Verificar triggers
listarTriggers()

// Paso 3: Probar manualmente
pruebaIndexacion()

// Paso 4: Si funciona manual, reconfigurar trigger
configurarTriggerDiario()
```

---

## 📝 Tips y Trucos

### Ver logs en tiempo real

```javascript
// En lugar de indexarPapersDiarios(), usa:
pruebaIndexacion()
// Esto muestra todos los logs en consola
```

---

### Forzar indexación ahora mismo

```javascript
// Ejecuta directamente (ignora trigger)
indexarPapersDiarios()
```

---

### Obtener papers de una especialidad específica

```javascript
// Ejemplo: Solo cardiología
const pmidsExcluir = obtenerPMIDsExistentes()
const papers = obtenerPapersCompletos('Cardiología', 5, pmidsExcluir)
Logger.log(papers)
```

---

### Cambiar la hora de ejecución

1. Edita `Config.gs`:
```javascript
TRIGGER_HOUR: 8, // Cambia de 6 a 8 (8 AM)
```

2. Reconfigura el trigger:
```javascript
configurarTriggerDiario()
```

---

### Personalizar queries de búsqueda

Edita `Config.gs` en la sección `QUERIES`:

```javascript
QUERIES: {
  'Medicina General': {
    terms: '(primary care OR general practitioner OR family medicine)', // Agregado
    count: 2
  },
  // ...
}
```

---

### Ver abstract completo (no truncado)

```javascript
const pmid = '12345678' // Reemplaza con tu PMID
const abstract = obtenerAbstract(pmid)
Logger.log(abstract)
```

---

## 🚨 Comandos de Emergencia

### Sistema no responde

```javascript
// Detener todo
desactivarTriggerDiario()
```

---

### Borrar y empezar de cero

```javascript
// 1. Borrar datos
limpiarTodosDatos()

// 2. Reinicializar
inicializarSheets()

// 3. Probar
pruebaIndexacion()

// 4. Reconfigurar
configurarTriggerDiario()
```

---

## 📊 Monitoreo

### Dashboard rápido

```javascript
function dashboard() {
  Logger.log('=== MEDAILY DASHBOARD ===\n')
  
  // Estadísticas
  const stats = obtenerEstadisticas()
  Logger.log(`Papers totales: ${stats.total}`)
  Logger.log('Por especialidad:')
  Object.keys(stats.porEspecialidad).forEach(esp => {
    Logger.log(`  - ${esp}: ${stats.porEspecialidad[esp]}`)
  })
  
  // Triggers
  Logger.log('\nTriggers:')
  const triggers = ScriptApp.getProjectTriggers()
  Logger.log(`  Activos: ${triggers.length}`)
  
  // Última ejecución
  const sheet = obtenerOCrearHoja(CONFIG.SHEET_NAME_LOGS)
  const lastRow = sheet.getLastRow()
  if (lastRow > 1) {
    const ultima = sheet.getRange(lastRow, 1, 1, 5).getValues()[0]
    Logger.log(`\nÚltima ejecución:`)
    Logger.log(`  Fecha: ${ultima[0]}`)
    Logger.log(`  Status: ${ultima[1]}`)
    Logger.log(`  Papers: ${ultima[2]}`)
  }
}

// Ejecutar dashboard
dashboard()
```

---

¡Estos ejemplos cubren todos los escenarios comunes de uso de MEDAILY! 🎉
