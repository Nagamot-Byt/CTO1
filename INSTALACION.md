# 📦 Guía de Instalación MEDAILY

Esta guía te llevará paso a paso para configurar el sistema de indexación automática de papers médicos.

## ⏱️ Tiempo estimado: 10-15 minutos

---

## 📋 Pre-requisitos

- Cuenta de Google (Gmail)
- Acceso a Google Sheets
- Acceso a Google Apps Script

---

## 🚀 Instalación Paso a Paso

### 1. Crear Google Sheet

1. Ve a [Google Sheets](https://sheets.google.com)
2. Crea un nuevo spreadsheet
3. Nómbralo: **"MEDAILY - Papers Médicos"**
4. Copia el ID del spreadsheet de la URL:
   ```
   https://docs.google.com/spreadsheets/d/[ESTE_ES_EL_ID]/edit
   ```

### 2. Abrir Apps Script

1. En tu Google Sheet, ve a: **Extensiones → Apps Script**
2. Se abrirá el editor de Apps Script
3. Elimina el código de ejemplo (función `myFunction`)

### 3. Crear Archivos del Script

Crea los siguientes archivos en el editor (File → New → Script file):

#### 3.1 Config.gs
1. Crea archivo: `Config.gs`
2. Copia el contenido del archivo `Config.gs` de este repositorio
3. **IMPORTANTE:** Actualiza estas líneas:
   ```javascript
   SHEET_ID: 'TU_SHEET_ID_AQUI', // ← Pega el ID que copiaste
   EMAIL: 'tu-email@ejemplo.com', // ← Tu email real
   ```

#### 3.2 TextUtils.gs
1. Crea archivo: `TextUtils.gs`
2. Copia el contenido completo del archivo

#### 3.3 PubMedAPI.gs
1. Crea archivo: `PubMedAPI.gs`
2. Copia el contenido completo del archivo

#### 3.4 SheetManager.gs
1. Crea archivo: `SheetManager.gs`
2. Copia el contenido completo del archivo

#### 3.5 Logger.gs
1. Crea archivo: `Logger.gs`
2. Copia el contenido completo del archivo

#### 3.6 Main.gs
1. Crea archivo: `Main.gs`
2. Copia el contenido completo del archivo

#### 3.7 Triggers.gs
1. Crea archivo: `Triggers.gs`
2. Copia el contenido completo del archivo

### 4. Guardar el Proyecto

1. Haz clic en el icono de **disco** (💾) o presiona `Ctrl+S`
2. Dale un nombre al proyecto: **"MEDAILY Script"**

### 5. Autorizar el Script

1. En el editor, selecciona la función: `probarConfiguracion`
2. Haz clic en **▶ Run**
3. Te pedirá permisos:
   - Clic en **Review permissions**
   - Selecciona tu cuenta de Google
   - Clic en **Advanced** → **Go to MEDAILY Script (unsafe)**
   - Clic en **Allow**

### 6. Inicializar las Hojas

1. Selecciona la función: `inicializarSheets`
2. Haz clic en **▶ Run**
3. Ve a tu Google Sheet y verifica que se crearon:
   - Hoja **PAPERS** con 8 columnas
   - Hoja **LOGS** con 5 columnas

### 7. Probar el Sistema

1. Selecciona la función: `pruebaIndexacion`
2. Haz clic en **▶ Run**
3. Espera 30-60 segundos
4. Verifica:
   - Tu Sheet tiene papers nuevos
   - Recibiste un email con el reporte
   - La hoja LOGS tiene una entrada

### 8. Configurar Trigger Automático

1. Selecciona la función: `configurarTriggerDiario`
2. Haz clic en **▶ Run**
3. Recibirás un email de confirmación
4. El sistema ahora se ejecutará automáticamente cada día a las 6 AM

---

## ✅ Verificación

### Checklist de Instalación

- [ ] Google Sheet creado
- [ ] ID del Sheet configurado en Config.gs
- [ ] Email configurado en Config.gs
- [ ] Todos los archivos .gs creados
- [ ] Script autorizado con permisos
- [ ] Hojas PAPERS y LOGS inicializadas
- [ ] Prueba de indexación exitosa
- [ ] Trigger diario configurado
- [ ] Email de confirmación recibido

---

## 🔧 Troubleshooting

### Problema: "Cannot read property 'getRange' of null"
**Solución:** Verifica que el SHEET_ID en Config.gs sea correcto

### Problema: No se reciben emails
**Solución:** 
- Verifica que el EMAIL en Config.gs sea correcto
- Revisa la carpeta de spam
- Verifica que MailApp tenga permisos

### Problema: "PubMed API error"
**Solución:** 
- Verifica tu conexión a internet
- PubMed puede estar temporalmente no disponible
- Espera unos minutos y reintenta

### Problema: No se encuentran papers
**Solución:**
- Es normal en algunos días
- Los filtros son estrictos (solo papers recientes, con abstract, etc.)
- El sistema seguirá intentando al día siguiente

---

## 📞 Soporte

Si encuentras problemas:

1. **Revisa los logs:** En Apps Script → View → Logs
2. **Revisa la hoja LOGS:** Contiene historial de errores
3. **Ejecuta:** `probarConfiguracion()` para diagnóstico

---

## 🎯 Próximos Pasos

Después de la instalación:

1. El sistema indexará automáticamente cada día a las 6 AM
2. Recibirás un email con el reporte diario
3. Puedes ejecutar `indexarPapersDiarios()` manualmente cuando quieras
4. Revisa la hoja LOGS para ver el historial

---

## 🔄 Mantenimiento

### Ver triggers activos
```javascript
listarTriggers()
```

### Desactivar temporalmente
```javascript
desactivarTriggerDiario()
```

### Reactivar
```javascript
configurarTriggerDiario()
```

### Limpiar duplicados (si es necesario)
```javascript
limpiarDuplicados()
```

### Ver estadísticas
```javascript
obtenerEstadisticas()
```

---

## 🎉 ¡Instalación Completa!

Tu sistema MEDAILY está listo para indexar papers médicos automáticamente.

**Disfruta de tu feed diario de papers científicos actualizados** 📚🔬
