# MEDAILY - PubMed Paper Indexer

Sistema automatizado de indexación de papers médicos desde PubMed a Google Sheets.

## 🚀 Características

- **Indexación automática diaria**: 4 papers médicos (2 medicina general, 1 cardiología, 1 diabetes)
- **Filtros avanzados**: Solo papers en inglés, con abstract, free full text, tipos específicos
- **Anti-duplicados**: Verificación mediante PMID
- **Resúmenes optimizados**: Truncamiento inteligente a 280 caracteres
- **Notificaciones por email**: Reporte diario de indexación
- **Logging completo**: Tracking de ejecuciones y errores

## 📋 Requisitos

1. **Google Sheets**:
   - Hoja "PAPERS" con columnas: fecha, titulo, resumen, link, especialidad, autor, imagen, pubmed_id
   - Hoja "LOGS" con columnas: timestamp, status, papers_count, errors, api_requests

2. **PubMed API**:
   - No requiere API key (acceso público)
   - Límite: 10 requests/segundo (implementado rate limiting de 500ms)

3. **Email configurado**: Para recibir notificaciones

## 🔧 Instalación

1. Crea un nuevo Google Sheets
2. Ve a **Extensiones** > **Apps Script**
3. Copia los archivos `.gs` en el editor:
   - `Config.gs`
   - `PubMedAPI.gs`
   - `SheetManager.gs`
   - `TextUtils.gs`
   - `Logger.gs`
   - `Main.gs`
   - `Triggers.gs`

4. Configura en `Config.gs`:
   - `SHEET_ID`: ID de tu Google Sheet
   - `EMAIL`: Tu email para notificaciones

5. Ejecuta `inicializarSheets()` una vez para crear headers

6. Configura el trigger diario ejecutando `configurarTriggerDiario()`

## 📊 Estructura de Datos

### Tabla PAPERS
| Campo | Tipo | Descripción |
|-------|------|-------------|
| fecha | DATE | Fecha de publicación en la app |
| titulo | STRING | Título del paper (max 200) |
| resumen | TEXT | Abstract truncado (280 chars) |
| link | URL | Link a PubMed |
| especialidad | STRING | Medicina General/Cardiología/Diabetes |
| autor | STRING | FirstAuthor et al |
| imagen | URL | Imagen de Unsplash |
| pubmed_id | STRING | PMID para deduplicación |

### Tabla LOGS
| Campo | Tipo | Descripción |
|-------|------|-------------|
| timestamp | DATETIME | Hora de ejecución |
| status | STRING | SUCCESS/FAILED |
| papers_count | NUMBER | Papers indexados |
| errors | TEXT | Errores encontrados |
| api_requests | NUMBER | Total de requests |

## 🎯 Uso

### Ejecución manual
```javascript
indexarPapersDiarios()
```

### Ejecución automática
El trigger configurado ejecuta diariamente a las 6:00 AM

## 🔍 Consultas PubMed

### Medicina General
```
(primary care OR general practitioner) AND 
free full text[filter] AND humans[filter] AND 
english[language] AND hasabstract AND 
(Review[ptyp] OR Clinical Trial[ptyp] OR Meta-Analysis[ptyp]) AND 
365[pdat]
```

### Cardiología
```
(cardiology OR heart disease) AND [filtros similares]
```

### Diabetes
```
(diabetes mellitus) AND [filtros similares]
```

## 📧 Notificaciones

Email diario con:
- Total de papers indexados
- Lista de títulos
- Errores (si aplican)
- Timestamp de ejecución

## 🐛 Troubleshooting

1. **No se indexan papers**: Verificar que las consultas retornan resultados en PubMed
2. **Duplicados**: El sistema verifica por PMID antes de insertar
3. **Errores de API**: Rate limiting implementado (500ms entre requests)
4. **Trigger no funciona**: Verificar permisos en Apps Script

## 📝 Logs

Consulta la hoja "LOGS" para:
- Historial de ejecuciones
- Debugging de errores
- Métricas de uso de API

## 🔐 Seguridad

- Sin API keys hardcoded
- Sanitización de inputs
- Respeto a rate limits de PubMed
- Manejo seguro de errores

## 📚 Referencias

- [PubMed E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/)
- [Google Apps Script](https://developers.google.com/apps-script)
- [Unsplash API](https://unsplash.com/developers)

## 👨‍💻 Autor

Sistema desarrollado para MEDAILY - Medical Papers Daily Indexer
