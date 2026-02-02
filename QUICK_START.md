# ⚡ Quick Start - MEDAILY

Guía ultra-rápida para poner en marcha MEDAILY en 15 minutos.

---

## 🎯 Lo que necesitas

- [ ] Cuenta de Google
- [ ] 15 minutos de tiempo
- [ ] Seguir estos pasos exactos

---

## 🚀 Pasos (sigue en orden)

### 1️⃣ Crear Google Sheet (2 min)

1. Ve a https://sheets.google.com
2. Clic en el botón `+` (Nuevo)
3. Nombra tu sheet: **"MEDAILY Papers"**
4. Copia el ID de la URL:
   ```
   https://docs.google.com/spreadsheets/d/ESTE_ES_TU_ID/edit
                                            ↑↑↑↑↑↑↑↑↑↑↑↑↑
   ```
5. Guárdalo en un lugar seguro

---

### 2️⃣ Abrir Apps Script (1 min)

1. En tu Google Sheet: **Extensiones** → **Apps Script**
2. Borra todo el código que aparece por defecto
3. Deja el editor abierto

---

### 3️⃣ Copiar Archivos (5 min)

Crea estos 7 archivos en Apps Script:

#### a) Config.gs
```
File → New → Script file → Nombre: "Config"
```
Copia TODO el contenido del archivo `Config.gs` de este repositorio

**⚠️ IMPORTANTE:** Actualiza estas 2 líneas:
```javascript
SHEET_ID: 'TU_SHEET_ID_AQUI', // ← Pega aquí el ID que copiaste
EMAIL: 'tu-email@ejemplo.com', // ← Pega tu email real
```

#### b) TextUtils.gs
```
File → New → Script file → Nombre: "TextUtils"
```
Copia el contenido de `TextUtils.gs`

#### c) PubMedAPI.gs
```
File → New → Script file → Nombre: "PubMedAPI"
```
Copia el contenido de `PubMedAPI.gs`

#### d) SheetManager.gs
```
File → New → Script file → Nombre: "SheetManager"
```
Copia el contenido de `SheetManager.gs`

#### e) Logger.gs
```
File → New → Script file → Nombre: "Logger"
```
Copia el contenido de `Logger.gs`

#### f) Main.gs
```
File → New → Script file → Nombre: "Main"
```
Copia el contenido de `Main.gs`

#### g) Triggers.gs
```
File → New → Script file → Nombre: "Triggers"
```
Copia el contenido de `Triggers.gs`

---

### 4️⃣ Guardar Proyecto (1 min)

1. Clic en 💾 o `Ctrl+S`
2. Nombra el proyecto: **"MEDAILY Script"**
3. Clic en OK

---

### 5️⃣ Autorizar Permisos (2 min)

1. En el dropdown de funciones, selecciona: `probarConfiguracion`
2. Clic en ▶️ **Run**
3. Te pedirá permisos:
   - Clic en **"Review permissions"**
   - Selecciona tu cuenta de Google
   - Clic en **"Advanced"**
   - Clic en **"Go to MEDAILY Script (unsafe)"**
   - Clic en **"Allow"**

**Nota:** Es seguro, es tu propio script.

---

### 6️⃣ Inicializar Sistema (2 min)

Ejecuta estas funciones en orden (una por una):

#### a) Inicializar Sheets
```
Dropdown → inicializarSheets → Run ▶️
```
Espera ~5 segundos

Ve a tu Google Sheet y verifica que se crearon 2 hojas:
- ✅ PAPERS (con 8 columnas)
- ✅ LOGS (con 5 columnas)

#### b) Probar Indexación
```
Dropdown → pruebaIndexacion → Run ▶️
```
Espera ~30 segundos

Ve a tu Google Sheet:
- ✅ Debes ver 4 papers nuevos en PAPERS
- ✅ Debes ver 1 entrada en LOGS
- ✅ Debes recibir un email con el reporte

**Si NO ves papers:** Revisa el log: `View → Logs`

---

### 7️⃣ Activar Trigger Automático (1 min)

```
Dropdown → configurarTriggerDiario → Run ▶️
```

Recibirás un email confirmando que el trigger está configurado.

**¡Listo!** El sistema ahora se ejecutará automáticamente cada día a las 6 AM.

---

## ✅ Verificación Final

### Checklist
- [ ] Google Sheet con 2 hojas (PAPERS y LOGS)
- [ ] Al menos 1 paper indexado
- [ ] Email recibido con reporte
- [ ] Email de confirmación de trigger
- [ ] Logs sin errores en Apps Script

### ¿Todo OK?
**¡Felicidades! 🎉 MEDAILY está funcionando.**

---

## 🎨 Personalización Rápida

### Cambiar horario de ejecución

En `Config.gs`:
```javascript
TRIGGER_HOUR: 8, // Cambiar de 6 a 8 (se ejecutará a las 8 AM)
```

Luego ejecuta nuevamente:
```
configurarTriggerDiario → Run ▶️
```

---

### Cambiar cantidad de papers

En `Config.gs`:
```javascript
PAPERS_PER_DAY: {
  'Medicina General': 3,  // Cambiar de 2 a 3
  'Cardiología': 2,       // Cambiar de 1 a 2
  'Diabetes': 1
}
```

---

### Agregar especialidad

En `Config.gs`, en la sección `QUERIES`:
```javascript
QUERIES: {
  'Medicina General': { terms: '...', count: 2 },
  'Cardiología': { terms: '...', count: 1 },
  'Diabetes': { terms: '...', count: 1 },
  
  // AGREGAR AQUÍ:
  'Pediatría': {
    terms: '(pediatrics OR children OR pediatric)',
    count: 1
  }
},
```

Y en `PAPERS_PER_DAY`:
```javascript
PAPERS_PER_DAY: {
  'Medicina General': 2,
  'Cardiología': 1,
  'Diabetes': 1,
  'Pediatría': 1  // AGREGAR AQUÍ
},
```

Y en `UNSPLASH_IMAGES`:
```javascript
UNSPLASH_IMAGES: {
  'Medicina General': 'https://...',
  'Cardiología': 'https://...',
  'Diabetes': 'https://...',
  'Pediatría': 'https://images.unsplash.com/photo-1541692641319-981cc79ee10a?w=800'
}
```

---

## 🆘 Problemas Comunes

### Error: "Cannot read property 'getRange' of null"
**Solución:** El SHEET_ID está mal. Verifica que copiaste el ID correcto en `Config.gs`

---

### No llegan emails
**Solución:** 
1. Verifica que el EMAIL en `Config.gs` sea correcto
2. Revisa la carpeta de SPAM
3. Espera unos minutos (a veces tarda)

---

### No se encuentran papers
**Solución:** Es normal algunos días. Los filtros son estrictos. Intenta manualmente:
```
Dropdown → indexarPapersDiarios → Run ▶️
```

---

### Trigger no funciona
**Solución:** 
```
Dropdown → listarTriggers → Run ▶️
```
Si no hay triggers, ejecuta nuevamente:
```
configurarTriggerDiario → Run ▶️
```

---

## 📚 Siguiente Paso

Una vez que todo funcione, lee:
- `README.md` - Visión general completa
- `EJEMPLOS.md` - Casos de uso avanzados
- `FAQ.md` - Preguntas frecuentes

---

## 🎯 Comandos Útiles

### Ver estadísticas
```
Dropdown → obtenerEstadisticas → Run ▶️
```
Luego: `View → Logs`

---

### Desactivar temporalmente
```
Dropdown → desactivarTriggerDiario → Run ▶️
```

---

### Reactivar
```
Dropdown → configurarTriggerDiario → Run ▶️
```

---

### Forzar indexación ahora
```
Dropdown → indexarPapersDiarios → Run ▶️
```

---

### Ver triggers activos
```
Dropdown → listarTriggers → Run ▶️
```
Luego: `View → Logs`

---

### Limpiar duplicados (si es necesario)
```
Dropdown → limpiarDuplicados → Run ▶️
```

---

## 🎉 ¡Eso es todo!

Tu sistema MEDAILY está configurado y funcionando.

**Cada día a las 6 AM:**
1. Buscará 4 papers médicos nuevos
2. Los indexará en tu Google Sheet
3. Te enviará un email con el reporte

**Sin intervención manual. Sin costo. Automático.**

---

## 💡 Tips Finales

1. **Revisa tu email diario** para ver qué papers se indexaron
2. **Revisa la hoja LOGS** si algo falla
3. **No modifiques las columnas** de las hojas PAPERS y LOGS
4. **Haz backup** de tu Sheet si lo deseas
5. **Comparte tu experiencia** con otros

---

## 📞 ¿Necesitas ayuda?

- Lee `FAQ.md` - Responde el 90% de preguntas
- Revisa `EJEMPLOS.md` - Casos de uso prácticos
- Ve los Logs: `View → Logs` en Apps Script
- Abre un Issue en GitHub

---

**Tiempo total invertido:** ~15 minutos
**Resultado:** Sistema de indexación automática funcionando 24/7

¡Disfruta tus papers diarios! 📚🔬
