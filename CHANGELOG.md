# Changelog

Todos los cambios notables de este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

---

## [1.0.0] - 2024-02-02

### 🎉 Lanzamiento Inicial

Primera versión completa y funcional de MEDAILY - Sistema de indexación automática de papers médicos de PubMed.

### ✨ Agregado

#### Core Functionality
- Sistema completo de indexación automática de papers médicos desde PubMed
- Integración con PubMed E-utilities API (esearch, esummary, efetch)
- Almacenamiento automático en Google Sheets
- Sistema de anti-duplicados por PMID
- Notificaciones por email con reportes detallados

#### Especialidades Médicas
- **Medicina General**: 2 papers/día
- **Cardiología**: 1 paper/día
- **Diabetes**: 1 paper/día

#### Filtros de Búsqueda
- Solo papers en inglés
- Free full text disponible
- Solo estudios en humanos
- Tipos: Reviews, Clinical Trials, Meta-Analysis
- Papers con abstract completo
- Rango: Últimos 365 días

#### Procesamiento de Texto
- Limpieza automática de HTML tags y entities
- Truncamiento inteligente de abstracts a 280 caracteres
- Normalización de títulos
- Formateo de autores (FirstAuthor et al)
- Extracción de texto desde XML

#### Google Sheets Integration
- Tabla PAPERS con 8 columnas
- Tabla LOGS para tracking de ejecuciones
- Headers formateados automáticamente
- Verificación de duplicados por PMID
- Estadísticas automáticas

#### Logging y Monitoreo
- Sistema de logs personalizado
- Logging en Google Sheets
- Tracking de API requests
- Reportes de éxito/error
- Stack traces completos en errores

#### Email Notifications
- Email HTML con diseño responsivo
- Reporte detallado de papers indexados
- Información de errores
- Logs de ejecución completos
- Email de confirmación de triggers

#### Triggers Automáticos
- Trigger diario configurable (default: 6 AM)
- Trigger de prueba (ejecución en 2 minutos)
- Gestión completa de triggers
- Verificación de estado
- Manejo de errores en triggers

#### Funciones de Utilidad
- `probarConfiguracion()`: Test de configuración
- `pruebaIndexacion()`: Test completo con logs
- `obtenerPaperPrueba()`: Debug de un paper
- `limpiarDuplicados()`: Limpieza de duplicados
- `obtenerEstadisticas()`: Estadísticas del Sheet
- `dashboard()`: Vista rápida del sistema

#### Rate Limiting
- Delay de 500ms entre requests a PubMed
- Respeto de límites de API (10 req/seg)
- Contador de API requests
- Muy por debajo de quotas de Google Apps Script

#### Seguridad
- Configuración centralizada (no hardcoded)
- Sanitización de inputs
- Validación de URLs
- OAuth scopes específicos
- Manejo seguro de errores

#### Documentación
- README completo con overview
- Guía de instalación paso a paso
- Ejemplos de uso para todos los casos
- FAQ con preguntas frecuentes
- Arquitectura técnica detallada
- Changelog versionado

#### Archivos de Proyecto
- `Config.gs`: Configuración centralizada
- `TextUtils.gs`: Utilidades de procesamiento de texto
- `PubMedAPI.gs`: Cliente de PubMed API
- `SheetManager.gs`: Gestión de Google Sheets
- `Logger.gs`: Sistema de logging y emails
- `Main.gs`: Orquestador principal
- `Triggers.gs`: Gestión de triggers
- `appsscript.json`: Configuración de Apps Script
- `Config.example.gs`: Ejemplo de configuración
- `.gitignore`: Archivos ignorados por git

#### Testing
- Funciones de testing manual
- Test de configuración
- Test de indexación completa
- Test de obtención de paper individual
- Trigger de prueba

### 🔧 Configuración

#### Personalizable
- Horario de ejecución
- Cantidad de papers por especialidad
- Especialidades médicas
- Queries de búsqueda
- Longitud de abstracts
- Rango de fechas de búsqueda
- URLs de imágenes
- Rate limiting

#### Valores por Defecto
- Ejecución: 6:00 AM diario
- Total papers: 4/día
- Abstract: 280 caracteres
- Título: 200 caracteres
- Búsqueda: 365 días hacia atrás
- API delay: 500ms

### 📊 Métricas

#### Performance
- Tiempo de ejecución: ~8-10 segundos
- API requests: ~10 por ejecución
- Uso de quotas: <2% diario

#### Capacidad
- Papers almacenables: ~625,000
- Duración proyectada: ~428 años
- Emails diarios: 1 (límite: 100)
- URLFetch calls: 10/día (límite: 20,000)

### 🎯 Casos de Uso Soportados

1. Instalación inicial
2. Ejecución manual
3. Ejecución automática
4. Debugging
5. Mantenimiento
6. Pausar/reactivar sistema
7. Limpieza de duplicados
8. Ver estadísticas
9. Personalización de especialidades
10. Cambio de horarios

### 📚 Referencias

- PubMed E-utilities API
- Google Apps Script
- Google Sheets API
- Gmail API (MailApp)
- Unsplash (imágenes)

### 🔗 Enlaces

- Repositorio: GitHub
- Documentación: README.md
- Instalación: INSTALACION.md
- Ejemplos: EJEMPLOS.md
- FAQ: FAQ.md
- Arquitectura: ARQUITECTURA.md

---

## [Unreleased]

### 🚀 Próximas Funcionalidades

- [ ] Soporte para más especialidades médicas
- [ ] Dashboard de visualización en Google Sheets
- [ ] API REST para acceso externo
- [ ] Tests automatizados
- [ ] CI/CD pipeline
- [ ] Integración con Zapier/Make
- [ ] Webhooks a Slack/Discord
- [ ] Batch processing de abstracts
- [ ] Caching de resultados
- [ ] Parallel requests (con rate limits)
- [ ] Filtros personalizables por usuario
- [ ] Monitoring y alertas avanzadas
- [ ] Métricas de calidad de papers
- [ ] Búsqueda por autor específico
- [ ] Notificaciones push móviles
- [ ] Exportación a PDF
- [ ] Integración con gestores de referencias (Zotero, Mendeley)
- [ ] Sistema de favoritos/bookmarks
- [ ] Categorización automática por temas
- [ ] Resúmenes generados por IA
- [ ] Traducción automática de abstracts

### 🐛 Bugs Conocidos

Ninguno reportado hasta el momento.

### 💡 Mejoras Propuestas

- Optimización de queries de PubMed
- Mejora en el algoritmo de truncamiento
- Mejor formateo de autores
- Soporte para múltiples idiomas
- Personalización de formato de email
- Dark mode en emails

---

## Tipos de Cambios

- **✨ Agregado**: Para nuevas funcionalidades
- **🔧 Cambiado**: Para cambios en funcionalidades existentes
- **🐛 Corregido**: Para corrección de bugs
- **🗑️ Deprecado**: Para funcionalidades que serán removidas
- **❌ Removido**: Para funcionalidades removidas
- **🔐 Seguridad**: Para vulnerabilidades corregidas
- **📚 Documentación**: Para cambios en documentación
- **🎨 Estilo**: Para cambios de formato/estilo

---

## Versionado

Este proyecto usa [Semantic Versioning](https://semver.org/):
- **MAJOR**: Cambios incompatibles en la API
- **MINOR**: Funcionalidades nuevas compatibles
- **PATCH**: Correcciones de bugs compatibles

**Formato**: MAJOR.MINOR.PATCH (ejemplo: 1.0.0)

---

## Contribuir

Para proponer cambios:
1. Fork el proyecto
2. Crea una rama con tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

Por favor, actualiza el CHANGELOG.md con tus cambios en la sección [Unreleased].

---

**Nota**: Las fechas están en formato ISO 8601 (YYYY-MM-DD)
