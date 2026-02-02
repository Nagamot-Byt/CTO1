# ❓ Preguntas Frecuentes (FAQ) - MEDAILY

---

## 📋 General

### ¿Qué es MEDAILY?

MEDAILY es un sistema automatizado que busca, procesa e indexa papers médicos de PubMed en Google Sheets diariamente. Obtiene 4 papers por día: 2 de medicina general, 1 de cardiología y 1 de diabetes.

### ¿Necesito pagar por algo?

No. MEDAILY es completamente gratuito:
- ✅ PubMed API es gratuita
- ✅ Google Apps Script es gratuito
- ✅ Google Sheets es gratuito
- ✅ El código es de código abierto

### ¿Necesito conocimientos técnicos?

No necesitas ser programador. Solo seguir la guía de instalación paso a paso. Sin embargo, conocimientos básicos de Google Sheets ayudan.

---

## 🔧 Instalación y Configuración

### ¿Cuánto tiempo toma la instalación?

Entre 10-15 minutos siguiendo la guía de instalación.

### ¿Puedo usar mi cuenta personal de Gmail?

Sí, puedes usar cualquier cuenta de Google (personal o empresarial).

### ¿Dónde obtengo el ID del Google Sheet?

El ID está en la URL de tu Google Sheet:
```
https://docs.google.com/spreadsheets/d/1a2b3c4d5e6f7g8h9i0j/edit
                                      ↑ Este es el ID ↑
```

### ¿Qué permisos necesita el script?

El script necesita:
- **Google Sheets:** Para leer/escribir datos
- **Gmail:** Para enviar notificaciones
- **External requests:** Para conectarse a PubMed API

Estos son permisos estándar y seguros.

---

## 🔄 Funcionamiento

### ¿Cómo funciona el sistema?

1. A las 6 AM cada día, el trigger se activa automáticamente
2. El script busca papers en PubMed con filtros específicos
3. Obtiene metadata y abstracts
4. Limpia y trunca el texto
5. Verifica que no sean duplicados
6. Los inserta en Google Sheets
7. Te envía un email con el reporte

### ¿Por qué solo 4 papers por día?

Para mantener la calidad y evitar saturación:
- Papers altamente filtrados (solo los mejores)
- Lectura manejable
- Respeto a los límites de PubMed API

Puedes modificar las cantidades en `Config.gs` si lo deseas.

### ¿A qué hora se ejecuta?

Por defecto a las 6:00 AM (hora de tu zona horaria de Google Account).

Puedes cambiar la hora editando `TRIGGER_HOUR` en `Config.gs`.

### ¿Qué pasa si no hay papers nuevos?

Recibirás un email notificando que no se encontraron papers que cumplan los criterios. Esto es normal algunos días.

---

## 🔍 Papers y Contenido

### ¿De dónde vienen los papers?

De PubMed, la base de datos médica más grande del mundo (NCBI/NIH).

### ¿Qué filtros se aplican?

- **Idioma:** Solo inglés
- **Acceso:** Free full text
- **Tipo:** Review, Clinical Trial o Meta-Analysis
- **Sujetos:** Solo humanos
- **Abstract:** Debe tener abstract completo
- **Fecha:** Últimos 365 días

### ¿Por qué el abstract está truncado?

Los abstracts se truncan a 280 caracteres para:
- Mantener formato tipo "tweet"
- Vista rápida del contenido
- Optimización para lectura móvil

El link lleva al abstract completo en PubMed.

### ¿Puedo cambiar las especialidades?

Sí. Edita `Config.gs` en la sección `QUERIES`:

```javascript
QUERIES: {
  'Oncología': {
    terms: '(cancer OR oncology)',
    count: 2
  },
  'Neurología': {
    terms: '(neurology OR brain)',
    count: 2
  }
}
```

También actualiza `UNSPLASH_IMAGES` con URLs de imágenes apropiadas.

---

## 🐛 Problemas Comunes

### No recibo emails

**Posibles causas:**
1. Email mal configurado en `Config.gs`
2. Los emails están en spam
3. Gmail bloqueó los emails

**Soluciones:**
1. Verifica el email en `Config.gs`
2. Revisa carpeta de spam
3. Agrega tu propia dirección a contactos
4. Verifica que MailApp tenga permisos

### El trigger no se ejecuta

**Posibles causas:**
1. Trigger no configurado
2. Script sin permisos
3. Error en ejecución anterior

**Soluciones:**
```javascript
// Verificar triggers
listarTriggers()

// Reconfigurar
configurarTriggerDiario()
```

### Error: "Cannot read property of null"

**Causa:** El SHEET_ID es incorrecto o el Sheet no existe

**Solución:**
1. Verifica el SHEET_ID en `Config.gs`
2. Asegúrate de que el Sheet existe y es accesible
3. Ejecuta `probarConfiguracion()` para diagnóstico

### "PubMed API error"

**Posibles causas:**
1. Sin conexión a internet
2. PubMed temporalmente no disponible
3. Límite de rate excedido

**Soluciones:**
1. Espera unos minutos
2. Verifica la conexión
3. Intenta ejecutar manualmente: `indexarPapersDiarios()`

### Papers duplicados en el Sheet

**Causa:** Error en el sistema de anti-duplicados (raro)

**Solución:**
```javascript
limpiarDuplicados()
```

### No se encuentran papers

**Causa:** Los filtros son muy estrictos y puede no haber papers nuevos ese día

**¿Es normal?** Sí, especialmente en fines de semana o días festivos

**Solución:** 
- El sistema intentará nuevamente al día siguiente
- Puedes ejecutar manualmente en otro momento
- Considera ampliar los criterios de búsqueda

---

## ⚙️ Personalización

### ¿Puedo cambiar la cantidad de papers?

Sí. Edita `Config.gs`:

```javascript
PAPERS_PER_DAY: {
  'Medicina General': 3,  // Cambiar de 2 a 3
  'Cardiología': 2,       // Cambiar de 1 a 2
  'Diabetes': 1
}
```

### ¿Puedo cambiar las imágenes?

Sí. Edita `Config.gs`:

```javascript
UNSPLASH_IMAGES: {
  'Medicina General': 'https://tu-url-de-imagen.com',
  'Cardiología': 'https://tu-url-de-imagen.com',
  'Diabetes': 'https://tu-url-de-imagen.com'
}
```

### ¿Puedo agregar más especialidades?

Sí. En `Config.gs`:

```javascript
PAPERS_PER_DAY: {
  'Medicina General': 2,
  'Cardiología': 1,
  'Diabetes': 1,
  'Pediatría': 1  // Nueva especialidad
},

QUERIES: {
  // ... especialidades existentes ...
  'Pediatría': {
    terms: '(pediatrics OR children)',
    count: 1
  }
},

UNSPLASH_IMAGES: {
  // ... imágenes existentes ...
  'Pediatría': 'https://images.unsplash.com/...'
}
```

### ¿Puedo cambiar el formato del abstract?

Sí. Edita `CONFIG.MAX_RESUMEN_LENGTH` en `Config.gs`:

```javascript
MAX_RESUMEN_LENGTH: 500, // Cambiar de 280 a 500
```

---

## 📊 Datos y Logs

### ¿Dónde se guardan los papers?

En la hoja **PAPERS** de tu Google Sheet.

### ¿Dónde veo los errores?

En tres lugares:
1. Hoja **LOGS** del Google Sheet
2. Apps Script → View → Logs
3. Emails de notificación (si hay errores)

### ¿Puedo exportar los datos?

Sí. Google Sheets permite exportar a:
- Excel (.xlsx)
- CSV
- PDF
- Otros formatos

### ¿Cuántos papers puedo almacenar?

Google Sheets permite hasta:
- 5 millones de celdas por spreadsheet
- Con 8 columnas: ~625,000 papers
- A 4 papers/día: ~428 años de datos 😄

---

## 🔐 Seguridad y Privacidad

### ¿Es seguro?

Sí:
- El código es open source (puedes revisarlo)
- Solo accede a PubMed y tu Google Sheet
- No envía datos a terceros
- No almacena información sensible

### ¿Puedo compartir mi Google Sheet?

Sí, pero ten en cuenta:
- El script está vinculado a tu cuenta
- Solo tú puedes ejecutar el script
- Otros solo podrán ver/editar datos manualmente

### ¿Qué pasa con mi API key de PubMed?

PubMed API no requiere API key para uso básico. El sistema usa el acceso público que permite 10 requests/segundo.

---

## 🔄 Mantenimiento

### ¿Necesita mantenimiento?

Mínimo:
- Revisa ocasionalmente que el trigger funcione
- Verifica la hoja LOGS mensualmente
- Limpia duplicados si es necesario (raro)

### ¿Se puede romper algo?

Muy raro, pero podría pasar si:
- PubMed cambia su API (poco probable)
- Google Apps Script cambia drásticamente (Google avisa con anticipación)
- Tu cuenta de Google tiene problemas

### ¿Cómo actualizo el sistema?

Si hay nuevas versiones:
1. Descarga los archivos nuevos
2. Reemplaza el contenido de los archivos .gs
3. Guarda los cambios
4. No necesitas reconfigurar triggers

---

## 💡 Tips y Trucos

### Recibir notificaciones en Slack/Discord

Puedes modificar `Logger.gs` para enviar webhooks a Slack o Discord en lugar de emails.

### Crear un dashboard visual

Usa Google Data Studio conectado a tu Sheet para visualizaciones avanzadas.

### Integrar con otras apps

Usa Zapier o Make.com para conectar MEDAILY con otras aplicaciones.

### Backup automático

Configura Google Drive para hacer backups automáticos de tu Sheet:
- File → Version history → See version history
- O usa Google Takeout

---

## 🆘 Obtener Ayuda

### ¿Dónde reporto bugs?

En los issues del repositorio de GitHub.

### ¿Dónde pido nuevas funcionalidades?

En los issues del repositorio con el tag "feature request".

### ¿Hay documentación adicional?

Sí:
- `README.md`: Visión general
- `INSTALACION.md`: Guía paso a paso
- `EJEMPLOS.md`: Casos de uso
- `ARQUITECTURA.md`: Detalles técnicos

---

## 🎓 Para Desarrolladores

### ¿Puedo modificar el código?

Sí, el código es open source. Puedes:
- Modificarlo
- Mejorarlo
- Compartir tus mejoras
- Crear versiones derivadas

### ¿Cómo contribuyo al proyecto?

1. Fork el repositorio
2. Crea una rama con tu feature
3. Haz tus cambios
4. Crea un Pull Request

### ¿Qué tecnologías usa?

- **Google Apps Script** (JavaScript)
- **PubMed E-utilities API**
- **Google Sheets API**
- **Gmail API**

---

## 📈 Estadísticas

### ¿Cuántos requests hace a PubMed?

Aproximadamente 8-12 requests por ejecución:
- 3 búsquedas (esearch) - una por especialidad
- 3 metadata (esummary)
- 4 abstracts (efetch)

Total: ~10 requests/día

PubMed permite 10 requests/segundo = 864,000 requests/día.

Estamos muy por debajo del límite.

---

¿No encontraste tu pregunta? Abre un issue en GitHub. 🚀
