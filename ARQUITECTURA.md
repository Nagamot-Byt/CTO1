# 🏗️ Arquitectura Técnica - MEDAILY

Documentación técnica detallada del sistema de indexación de papers médicos.

---

## 📐 Diagrama de Arquitectura

```
┌─────────────────────────────────────────────────────────────────┐
│                         MEDAILY SYSTEM                          │
└─────────────────────────────────────────────────────────────────┘

┌──────────────┐      ┌──────────────┐      ┌──────────────┐
│   Trigger    │─────▶│   Main.gs    │─────▶│ SheetManager │
│  (6 AM)      │      │ (Orquestador)│      │   (Sheets)   │
└──────────────┘      └──────────────┘      └──────────────┘
                            │                        │
                            ▼                        ▼
                      ┌──────────────┐      ┌──────────────┐
                      │ PubMedAPI.gs │      │   Logger.gs  │
                      │ (API Client) │      │ (Email/Logs) │
                      └──────────────┘      └──────────────┘
                            │                        │
                            ▼                        ▼
                      ┌──────────────┐      ┌──────────────┐
                      │   PubMed     │      │  Gmail API   │
                      │   E-utils    │      │              │
                      └──────────────┘      └──────────────┘
```

---

## 📁 Estructura de Archivos

### Config.gs
**Propósito:** Configuración centralizada del sistema

**Responsabilidades:**
- Almacenar constantes globales
- IDs de Google Sheets
- Configuración de emails
- URLs de APIs
- Queries de búsqueda
- Filtros de PubMed
- Rate limiting

**Funciones principales:**
- `getConfig()`: Obtener configuración
- `construirQuery(especialidad)`: Construir query con filtros
- `validarConfiguracion()`: Validar configuración antes de ejecutar

---

### TextUtils.gs
**Propósito:** Procesamiento y limpieza de texto

**Responsabilidades:**
- Limpiar HTML tags
- Convertir HTML entities
- Truncar texto manteniendo palabras completas
- Formatear autores
- Normalizar títulos
- Extraer texto de XML

**Funciones principales:**
- `limpiarTexto(texto)`: Remover HTML y entities
- `truncarTexto(texto, maxChars)`: Truncar inteligentemente
- `formatearAutor(autores)`: "FirstAuthor et al"
- `normalizarTitulo(titulo)`: Normalizar y truncar título
- `extraerTextoXML(xml, tagName)`: Parser XML simple
- `esTextoValido(texto)`: Validación de texto

**Algoritmo de truncamiento:**
```javascript
1. Limpiar texto (remover HTML)
2. Si length <= maxChars: return texto
3. Truncar en maxChars
4. Buscar último espacio antes de maxChars
5. Cortar en ese espacio
6. Agregar "..."
```

---

### PubMedAPI.gs
**Propósito:** Cliente para PubMed E-utilities API

**Responsabilidades:**
- Realizar requests HTTP a PubMed
- Implementar rate limiting (500ms entre requests)
- Parsear respuestas JSON/XML
- Construir objetos Paper completos
- Tracking de API requests

**Endpoints utilizados:**

#### 1. esearch.fcgi
**Uso:** Buscar PMIDs que coincidan con query

**Request:**
```
GET https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi
?db=pubmed
&term=<query>
&retmax=10
&retmode=json
```

**Response:**
```json
{
  "esearchresult": {
    "idlist": ["12345678", "87654321"]
  }
}
```

#### 2. esummary.fcgi
**Uso:** Obtener metadata (título, autores, fecha)

**Request:**
```
GET https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi
?db=pubmed
&id=12345678,87654321
&retmode=json
```

**Response:**
```json
{
  "result": {
    "12345678": {
      "title": "Title of the paper",
      "authors": [...],
      "pubdate": "2024",
      "source": "Journal Name"
    }
  }
}
```

#### 3. efetch.fcgi
**Uso:** Obtener abstract completo

**Request:**
```
GET https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi
?db=pubmed
&id=12345678
&rettype=abstract
&retmode=xml
```

**Response:** XML con abstract completo

**Funciones principales:**
- `realizarRequestPubMed(url)`: HTTP request con rate limiting
- `buscarPapers(query, maxResults)`: Esearch - Obtener PMIDs
- `obtenerMetadata(pmids)`: Esummary - Obtener metadata
- `obtenerAbstract(pmid)`: Efetch - Obtener abstract
- `extraerAbstractDeXML(xml)`: Parser de abstract XML
- `obtenerPapersCompletos(especialidad, cantidad, pmidsExcluir)`: Flujo completo
- `obtenerTodosPapersDiarios(pmidsExcluir)`: Obtener todos los papers del día

**Rate Limiting:**
```javascript
const API_DELAY_MS = 500; // 500ms entre requests

function realizarRequestPubMed(url) {
  Utilities.sleep(API_DELAY_MS);  // Esperar antes de request
  // ... hacer request
}
```

**Límites de PubMed:**
- 10 requests/segundo (sin API key)
- 500ms = 2 requests/segundo (muy conservador)

---

### SheetManager.gs
**Propósito:** Gestión de Google Sheets

**Responsabilidades:**
- Crear y formatear hojas
- Insertar papers
- Verificar duplicados (por PMID)
- Registrar logs
- Obtener estadísticas
- Limpiar duplicados

**Estructura de Datos:**

#### Tabla PAPERS
```
| fecha | titulo | resumen | link | especialidad | autor | imagen | pubmed_id |
|-------|--------|---------|------|--------------|-------|--------|-----------|
| DATE  | STRING | TEXT    | URL  | STRING       | STRING| URL    | STRING    |
```

**Columnas:**
1. **fecha**: Date - Fecha de indexación
2. **titulo**: String(200) - Título del paper
3. **resumen**: Text(280) - Abstract truncado
4. **link**: URL - Link a PubMed
5. **especialidad**: String - Categoria médica
6. **autor**: String - FirstAuthor et al
7. **imagen**: URL - Imagen de Unsplash
8. **pubmed_id**: String - PMID único

#### Tabla LOGS
```
| timestamp | status | papers_count | errors | api_requests |
|-----------|--------|--------------|--------|--------------|
| DATETIME  | STRING | NUMBER       | TEXT   | NUMBER       |
```

**Funciones principales:**
- `obtenerSpreadsheet()`: Acceder al Sheet configurado
- `obtenerOCrearHoja(nombreHoja)`: Get or create sheet
- `inicializarHojaPapers()`: Crear tabla PAPERS
- `inicializarHojaLogs()`: Crear tabla LOGS
- `inicializarSheets()`: Inicializar ambas hojas
- `obtenerPMIDsExistentes()`: Obtener todos los PMIDs
- `paperYaExiste(sheet, pmid)`: Verificar duplicado
- `insertarPaper(paper)`: Insertar un paper
- `insertarPapers(papers)`: Insertar batch
- `registrarLog(status, papersCount, errors, apiRequests)`: Log de ejecución
- `obtenerEstadisticas()`: Stats del Sheet
- `limpiarDuplicados()`: Eliminar duplicados

**Anti-duplicados:**
```javascript
function paperYaExiste(sheet, pmid) {
  // 1. Obtener columna de PMIDs
  const pmids = sheet.getRange(2, 8, lastRow-1, 1).getValues()
  
  // 2. Buscar coincidencia
  return pmids.some(row => String(row[0]) === String(pmid))
}
```

---

### Logger.gs
**Propósito:** Logging y notificaciones

**Responsabilidades:**
- Acumular logs de ejecución
- Formatear emails HTML
- Enviar notificaciones
- Reportes de éxito/error
- Email de confirmación de triggers

**Tipos de Emails:**

#### 1. Email de Indexación Exitosa
- Resumen de ejecución
- Lista de papers indexados
- Estadísticas
- Logs completos

#### 2. Email de Error
- Mensaje de error
- Stack trace
- Timestamp

#### 3. Email de Confirmación de Trigger
- Confirmación de configuración
- Horario de ejecución
- Instrucciones

**Funciones principales:**
- `resetearLogPersonalizado()`: Reset log buffer
- `agregarLogPersonalizado(mensaje)`: Agregar mensaje
- `obtenerLogPersonalizado()`: Obtener todos los logs
- `enviarNotificacionEmail(resultado)`: Email principal
- `enviarEmailError(error)`: Email de error
- `crearResultado(...)`: Crear objeto resultado

**Formato de Email:**
```html
<!DOCTYPE html>
<html>
  <head>
    <style>
      /* Estilos inline para compatibilidad */
      .header { background-color: #34a853; }
      .paper { box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Contenido -->
    </div>
  </body>
</html>
```

---

### Main.gs
**Propósito:** Orquestador principal

**Responsabilidades:**
- Coordinar todo el flujo de indexación
- Manejo de errores global
- Logging completo
- Funciones de utilidad y testing

**Flujo de Ejecución:**

```
indexarPapersDiarios()
  │
  ├─ validarConfiguracion()
  │
  ├─ obtenerPMIDsExistentes()
  │    └─ SheetManager
  │
  ├─ obtenerTodosPapersDiarios(pmidsExistentes)
  │    └─ PubMedAPI
  │         ├─ buscarPapers()
  │         ├─ obtenerMetadata()
  │         └─ obtenerAbstract()
  │
  ├─ insertarPapers(papers)
  │    └─ SheetManager
  │         └─ paperYaExiste() (anti-duplicados)
  │
  ├─ registrarLog()
  │    └─ SheetManager
  │
  └─ enviarNotificacionEmail()
       └─ Logger
```

**Funciones principales:**
- `indexarPapersDiarios()`: **FUNCIÓN PRINCIPAL**
- `probarConfiguracion()`: Test de configuración
- `pruebaIndexacion()`: Test completo con logs
- `obtenerPaperPrueba()`: Debug de un paper
- `limpiarTodosDatos()`: Wipe completo (solo dev)

**Manejo de Errores:**
```javascript
try {
  // Flujo normal
} catch (error) {
  // Logging
  agregarLogPersonalizado(`ERROR: ${error.message}`)
  
  // Registrar en Sheet
  registrarLog('FAILED', 0, error.message, ...)
  
  // Email de error
  enviarEmailError(error)
  
  // Re-throw para logs de Apps Script
  throw error
}
```

---

### Triggers.gs
**Propósito:** Gestión de triggers automáticos

**Responsabilidades:**
- Crear trigger diario
- Listar triggers activos
- Eliminar triggers
- Verificar estado
- Triggers de prueba

**Funciones principales:**
- `configurarTriggerDiario()`: Crear trigger a las 6 AM
- `eliminarTriggersExistentes()`: Limpiar triggers
- `listarTriggers()`: Ver triggers activos
- `configurarTriggerPrueba()`: Trigger en 2 minutos
- `desactivarTriggerDiario()`: Pausar sistema
- `verificarEstadoTriggers()`: Reporte de estado
- `onTriggerError(e)`: Handler de errores

**Tipos de Triggers:**

```javascript
// Trigger diario a hora específica
ScriptApp.newTrigger('indexarPapersDiarios')
  .timeBased()
  .atHour(6)
  .everyDays(1)
  .create()

// Trigger único a hora específica
ScriptApp.newTrigger('indexarPapersDiarios')
  .timeBased()
  .at(new Date('2024-01-01 06:00:00'))
  .create()
```

---

## 🔄 Flujo de Datos Completo

### 1. Trigger se Activa (6 AM)
```
ScriptApp Trigger
  └─▶ indexarPapersDiarios()
```

### 2. Validación
```
validarConfiguracion()
  ├─ Verificar SHEET_ID
  ├─ Verificar EMAIL
  └─ Verificar acceso a Sheet
```

### 3. Obtener PMIDs Existentes
```
obtenerPMIDsExistentes()
  └─ SELECT pubmed_id FROM PAPERS
  └─ Return: ['12345678', '87654321', ...]
```

### 4. Buscar Papers en PubMed

**Para cada especialidad:**

```
obtenerPapersCompletos('Medicina General', 2, pmidsExcluir)
  │
  ├─ construirQuery('Medicina General')
  │   └─ Return: "(primary care OR...) AND free full text[filter] AND..."
  │
  ├─ buscarPapers(query, 2)
  │   ├─ HTTP GET esearch.fcgi
  │   ├─ Utilities.sleep(500ms) [rate limiting]
  │   └─ Return: ['11111111', '22222222']
  │
  ├─ Filtrar PMIDs excluidos
  │   └─ ['11111111', '22222222'] - pmidsExcluir
  │
  ├─ obtenerMetadata(['11111111', '22222222'])
  │   ├─ HTTP GET esummary.fcgi
  │   ├─ Utilities.sleep(500ms)
  │   └─ Return: {11111111: {title: ..., authors: ...}, ...}
  │
  └─ Para cada PMID:
      ├─ obtenerAbstract('11111111')
      │   ├─ HTTP GET efetch.fcgi
      │   ├─ Utilities.sleep(500ms)
      │   ├─ extraerAbstractDeXML(xml)
      │   └─ Return: "Abstract text..."
      │
      ├─ limpiarTexto(abstract)
      ├─ truncarTexto(abstract, 280)
      ├─ normalizarTitulo(titulo)
      └─ formatearAutor(autores)
      
  └─ Return: [{fecha, titulo, resumen, link, ...}, ...]
```

### 5. Insertar Papers
```
insertarPapers(papers)
  │
  └─ Para cada paper:
      ├─ paperYaExiste(sheet, paper.pubmed_id)
      │   └─ Return: false
      │
      ├─ sheet.appendRow([fecha, titulo, resumen, ...])
      └─ Return: true (insertado)
```

### 6. Logging y Notificación
```
registrarLog('SUCCESS', 4, '', 12)
  └─ INSERT INTO LOGS (timestamp, status, papers_count, errors, api_requests)

enviarNotificacionEmail(resultado)
  ├─ Construir HTML email
  ├─ Adjuntar papers indexados
  ├─ Incluir logs de ejecución
  └─ MailApp.sendEmail()
```

---

## 🔐 Seguridad

### Autenticación y Permisos

**OAuth Scopes requeridos:**
```
https://www.googleapis.com/auth/spreadsheets
https://www.googleapis.com/auth/script.external_request
https://www.googleapis.com/auth/gmail.send
```

### Rate Limiting

**PubMed:**
- Límite: 10 requests/segundo
- Implementado: 2 requests/segundo (500ms delay)
- Margen de seguridad: 5x

**Google Apps Script:**
- Quotas: https://developers.google.com/apps-script/guides/services/quotas
- URLFetch: 20,000 calls/day
- MailApp: 100 emails/day
- Runtime: 6 min/execution

### Sanitización

**Inputs:**
- URLs: Validación de formato
- Texto: Remover HTML tags
- PMIDs: Conversión a string

**Outputs:**
- HTML entities en emails
- SQL injection: N/A (no usa SQL)

---

## 📊 Métricas y Performance

### Tiempo de Ejecución Típico

```
┌─────────────────────────────────────┬──────────┐
│ Operación                           │ Tiempo   │
├─────────────────────────────────────┼──────────┤
│ Validación                          │ 0.5s     │
│ Obtener PMIDs existentes            │ 1.0s     │
│ Buscar papers (3 especialidades)    │ 1.5s     │
│ Obtener metadata (4 papers)         │ 0.5s     │
│ Obtener abstracts (4 papers)        │ 2.0s     │
│ Procesamiento de texto              │ 0.2s     │
│ Inserción en Sheet                  │ 1.0s     │
│ Logging                             │ 0.5s     │
│ Envío de email                      │ 1.0s     │
├─────────────────────────────────────┼──────────┤
│ TOTAL                               │ ~8-10s   │
└─────────────────────────────────────┴──────────┘
```

### API Requests por Ejecución

```
┌─────────────────────────────────────┬───────┐
│ Endpoint                            │ Count │
├─────────────────────────────────────┼───────┤
│ esearch.fcgi                        │ 3     │
│ esummary.fcgi                       │ 3     │
│ efetch.fcgi                         │ 4     │
├─────────────────────────────────────┼───────┤
│ TOTAL                               │ 10    │
└─────────────────────────────────────┴───────┘
```

### Uso de Cuotas de Google

```
Diario:
- URLFetch calls: 10 (0.05% de 20,000)
- Email sends: 1 (1% de 100)
- Runtime: ~10s (2.7% de 6 min)

Mensual (30 días):
- URLFetch calls: 300 (1.5%)
- Email sends: 30 (30%)
- Runtime: 5 min (83%)
```

**Conclusión:** Muy por debajo de los límites

---

## 🧪 Testing

### Niveles de Testing

#### 1. Unit Testing (Manual)
```javascript
// Probar función individual
const texto = limpiarTexto("<p>Hello &amp; world</p>")
Logger.log(texto) // "Hello & world"
```

#### 2. Integration Testing
```javascript
// Probar configuración completa
probarConfiguracion()
```

#### 3. End-to-End Testing
```javascript
// Probar flujo completo
pruebaIndexacion()
```

### Casos de Prueba

```javascript
// Test 1: Configuración
probarConfiguracion()

// Test 2: Obtener un paper
obtenerPaperPrueba()

// Test 3: Indexación completa
pruebaIndexacion()

// Test 4: Trigger de prueba (2 min)
configurarTriggerPrueba()
```

---

## 🚀 Optimizaciones Futuras

### Performance
- [ ] Batch processing de abstracts
- [ ] Caching de resultados
- [ ] Parallel requests (dentro de rate limits)

### Funcionalidades
- [ ] Soporte para más especialidades
- [ ] Filtros personalizables por usuario
- [ ] Dashboard de visualización
- [ ] API REST para acceso externo
- [ ] Integración con Zapier/Make

### Calidad
- [ ] Tests automatizados
- [ ] CI/CD pipeline
- [ ] Monitoring y alertas
- [ ] Métricas de calidad de papers

---

## 📚 Referencias Técnicas

- [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
- [Google Apps Script Reference](https://developers.google.com/apps-script/reference)
- [Google Sheets API](https://developers.google.com/sheets/api)
- [MailApp Class](https://developers.google.com/apps-script/reference/mail/mail-app)
- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)

---

**Última actualización:** 2024
**Versión:** 1.0.0
