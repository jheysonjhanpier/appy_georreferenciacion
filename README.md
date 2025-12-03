# Georreferenciador - Aplicación Web

Una aplicación web moderna para cargar datos de ubicaciones desde Excel y visualizarlas en un mapa interactivo.

## Características

✨ **Principales:**
- 📥 Carga de archivos Excel (.xlsx, .xls) y CSV
- 🗺️ Visualización en mapa interactivo usando Leaflet/OpenStreetMap
- 📍 Marcadores interactivos con información de cada ubicación
- 🎯 Búsqueda y filtrado de ubicaciones
- 📊 Estadísticas en tiempo real
- 🎨 Interfaz moderna y responsiva
- 🌐 Sin necesidad de instalar nada - funciona completamente en el navegador

## Cómo Usar

### 1. Preparar el archivo correctamente

**Importante:** El archivo debe tener **exactamente 2 columnas**:

| Descripción | Coordenadas |
|------------|-------------|
| Casa Principal | 40.7128,-74.0060 |
| Sucursal Norte | 40.7489,-73.9680 |

- **Primera columna**: Nombre o descripción del lugar
- **Segunda columna**: Coordenadas en formato `latitud,longitud` (separadas por coma)

### 2. Ejecutar la aplicación

1. Abre tu navegador (Chrome, Firefox, Edge, Safari)
2. Ve a: `http://localhost/appy_georreferenciacion/`
3. Haz clic en "Selecciona archivo Excel"
4. Elige tu archivo (Excel o CSV)
5. Haz clic en "Subir archivo"

### 3. Interactuar con el mapa

- **Zoom**: Rueda del ratón o botones +/-
- **Mover**: Arrastra con el botón izquierdo del ratón
- **Ver detalles**: Haz clic en cualquier marcador
- **Resaltar ubicación**: Haz clic en una ubicación en la lista lateral
- **Limpiar mapa**: Haz clic en "Limpiar Mapa"

## Archivos

- `index.html` - Estructura HTML de la aplicación
- `app.js` - Lógica JavaScript
- `ejemplo_datos.csv` - Archivo de ejemplo para probar

## Tecnologías Usadas

- **Leaflet.js** - Librería de mapas interactivos
- **OpenStreetMap** - Datos de mapas
- **SheetJS (XLSX)** - Lectura de archivos Excel
- **Bootstrap 5** - Estilos CSS
- **HTML5 & JavaScript** - Frontend puro

## Requisitos del Sistema

- Navegador web moderno (Chrome, Firefox, Edge, Safari)
- Conexión a internet (para descargar las librerías y los mapas)

## Limitaciones Conocidas

- El máximo recomendado es 5000-10000 marcadores (según el navegador)
- La aplicación requiere conexión a internet
- Los archivos Excel muy grandes pueden tardar en procesarse

## Tips Útiles

1. **Obtener coordenadas de Google Maps**: Haz clic derecho en un lugar en Google Maps y copia las coordenadas
2. **Formato flexible**: Puedes usar separadores de espacios o comas en las coordenadas:
   - `40.7128,-74.0060` ✓
   - `40.7128 -74.0060` ✓
   - `40.7128; -74.0060` ✓
3. **Exportar desde Google Sheets**: Puedes crear tu hoja en Google Sheets y descargarla como Excel
4. **Validar coordenadas**: Las latitudes deben estar entre -90 y 90, las longitudes entre -180 y 180

## Soporte

Si encuentras problemas:
1. Verifica que el archivo tenga exactamente 2 columnas
2. Asegúrate de que el formato de coordenadas sea: `latitud,longitud`
3. Prueba con el archivo `ejemplo_datos.csv` incluido
4. Abre la consola del navegador (F12) para ver mensajes de error

## Licencia

Uso libre para propósitos educativos y comerciales.
