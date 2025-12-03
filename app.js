// Variables globales
let map;
let markers = [];
let locations = [];
let currentHighlightedMarker = null;

// Inicializar el mapa cuando el documento esté listo
document.addEventListener('DOMContentLoaded', function() {
    initializeMap();
    setupEventListeners();
});

/**
 * Inicializa el mapa de Leaflet
 */
function initializeMap() {
    // Crear mapa centrado en el mundo
    map = L.map('map').setView([20, 0], 2);

    // Agregar capa de OpenStreetMap
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
        minZoom: 2
    }).addTo(map);
}

/**
 * Configura los eventos de los elementos de la UI
 */
function setupEventListeners() {
    const excelFile = document.getElementById('excelFile');
    const uploadBtn = document.getElementById('uploadBtn');
    const clearBtn = document.getElementById('clearBtn');

    // Habilitar botón cuando se selecciona un archivo
    excelFile.addEventListener('change', function() {
        uploadBtn.disabled = !this.files.length;
    });

    // Evento para subir archivo
    uploadBtn.addEventListener('click', handleFileUpload);

    // Evento para limpiar mapa
    clearBtn.addEventListener('click', clearMap);
}

/**
 * Maneja la carga del archivo
 */
function handleFileUpload() {
    const fileInput = document.getElementById('excelFile');
    const file = fileInput.files[0];

    if (!file) {
        showAlert('Por favor selecciona un archivo', 'error');
        return;
    }

    // Mostrar spinner
    const spinner = document.getElementById('loadingSpinner');
    const btnText = document.getElementById('btnText');
    spinner.classList.add('show');
    btnText.textContent = 'Procesando...';
    document.getElementById('uploadBtn').disabled = true;

    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            const data = new Uint8Array(event.target.result);
            const workbook = XLSX.read(data, { type: 'array' });

            // Obtener la primera hoja
            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];

            // Convertir a JSON
            const jsonData = XLSX.utils.sheet_to_json(sheet);

            // Procesar los datos
            if (jsonData.length > 0) {
                processLocations(jsonData);
                showAlert(`Se cargaron ${jsonData.length} ubicaciones correctamente`, 'success');
            } else {
                showAlert('El archivo Excel está vacío', 'error');
            }
        } catch (error) {
            console.error('Error al procesar el archivo:', error);
            showAlert('Error al procesar el archivo. Verifica que sea un Excel válido', 'error');
        } finally {
            // Ocultar spinner
            spinner.classList.remove('show');
            btnText.textContent = 'Subir archivo';
            document.getElementById('uploadBtn').disabled = false;
        }
    };

    reader.readAsArrayBuffer(file);
}

/**
 * Procesa las ubicaciones del Excel
 */
function processLocations(rawData) {
    locations = [];
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    // Obtener las columnas
    const columnKeys = Object.keys(rawData[0]);

    if (columnKeys.length < 2) {
        showAlert('El archivo debe tener al menos 2 columnas: Descripción y Coordenadas', 'error');
        return;
    }

    const descColumn = columnKeys[0];
    const coordColumn = columnKeys[1];

    // Procesar cada fila
    rawData.forEach((row, index) => {
        const description = String(row[descColumn] || '').trim();
        const coordString = String(row[coordColumn] || '').trim();

        // Parsear las coordenadas (formato: "latitud,longitud")
        const coords = parseCoordinates(coordString);

        if (coords) {
            const location = {
                id: index,
                description: description || `Ubicación ${index + 1}`,
                lat: coords.lat,
                lon: coords.lon
            };

            locations.push(location);
            addMarkerToMap(location);
        } else {
            console.warn(`Fila ${index + 1}: Formato de coordenadas inválido. Esperado: "latitud,longitud"`);
        }
    });

    // Validar que se cargaron ubicaciones
    if (locations.length === 0) {
        showAlert('No se encontraron coordenadas válidas. Formato esperado: "latitud,longitud"', 'error');
        return;
    }

    // Actualizar UI
    updateLocationsList();
    updateStats();

    // Ajustar vista del mapa a los marcadores
    if (locations.length > 0) {
        zoomToMarkers();
        document.getElementById('clearBtn').style.display = 'block';
    }
}

/**
 * Parsea una cadena de coordenadas en formato "latitud,longitud"
 */
function parseCoordinates(coordString) {
    if (!coordString) return null;

    // Limpiar espacios
    const cleaned = coordString.trim();

    // Buscar separadores comunes: coma, punto y coma, espacio
    let parts = cleaned.split(/[,;]/);

    if (parts.length !== 2) {
        // Intentar con espacios
        parts = cleaned.split(/\s+/);
    }

    if (parts.length !== 2) {
        return null;
    }

    const lat = parseFloat(parts[0].trim());
    const lon = parseFloat(parts[1].trim());

    // Validar rangos
    if (!isNaN(lat) && !isNaN(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        return { lat, lon };
    }

    return null;
}

/**
 * Agrega un marcador al mapa
 */
function addMarkerToMap(location) {
    // Crear icono personalizado
    const markerIcon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowSize: [41, 41]
    });

    // Crear marcador
    const marker = L.marker([location.lat, location.lon], { icon: markerIcon });

    // Crear contenido del popup
    const popupContent = `
        <div class="popup-content">
            <strong>${location.description}</strong>
            <p style="margin: 5px 0; font-size: 12px;">
                Lat: ${location.lat.toFixed(6)}<br>
                Lon: ${location.lon.toFixed(6)}
            </p>
        </div>
    `;

    marker.bindPopup(popupContent);

    // Agregar evento de click para resaltar
    marker.on('click', function() {
        highlightLocation(location.id);
    });

    marker.on('mouseover', function() {
        this.openPopup();
    });

    marker.addTo(map);
    markers.push(marker);
    location.marker = marker; // Guardar referencia al marcador
}

/**
 * Actualiza la lista de ubicaciones en el sidebar
 */
function updateLocationsList() {
    const locationsList = document.getElementById('locationsList');
    const locationsSection = document.getElementById('locationsSection');

    locationsList.innerHTML = '';

    locations.forEach(location => {
        const div = document.createElement('div');
        div.className = 'location-item';
        div.dataset.id = location.id;

        div.innerHTML = `
            <div class="location-item-title">${location.description}</div>
            <div class="location-item-coords">${location.lat.toFixed(4)}, ${location.lon.toFixed(4)}</div>
        `;

        div.addEventListener('click', function() {
            highlightLocation(location.id);
            location.marker.openPopup();
        });

        locationsList.appendChild(div);
    });

    if (locations.length > 0) {
        locationsSection.style.display = 'block';
    }
}

/**
 * Actualiza las estadísticas
 */
function updateStats() {
    const statsSection = document.getElementById('statsSection');
    const totalCount = document.getElementById('totalCount');

    if (locations.length > 0) {
        statsSection.style.display = 'block';
        totalCount.textContent = locations.length;
    } else {
        statsSection.style.display = 'none';
    }
}

/**
 * Resalta una ubicación en el mapa y en la lista
 */
function highlightLocation(id) {
    // Remover resaltado anterior
    document.querySelectorAll('.location-item').forEach(item => {
        item.classList.remove('active');
    });

    if (currentHighlightedMarker) {
        currentHighlightedMarker.setIcon(
            L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        );
    }

    // Resaltar el nuevo
    const location = locations.find(l => l.id === id);
    if (location) {
        document.querySelector(`[data-id="${id}"]`).classList.add('active');

        // Cambiar color del marcador a rojo
        location.marker.setIcon(
            L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        );

        currentHighlightedMarker = location.marker;

        // Centrar el mapa en la ubicación
        map.setView([location.lat, location.lon], 15);
    }
}

/**
 * Ajusta la vista del mapa para mostrar todos los marcadores
 */
function zoomToMarkers() {
    if (markers.length === 0) return;

    const group = new L.featureGroup(markers);
    map.fitBounds(group.getBounds().pad(0.1));
}

/**
 * Limpia el mapa y reinicia la aplicación
 */
function clearMap() {
    locations = [];
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    currentHighlightedMarker = null;

    // Limpiar UI
    document.getElementById('excelFile').value = '';
    document.getElementById('uploadBtn').disabled = true;
    document.getElementById('locationsList').innerHTML = '';
    document.getElementById('locationsSection').style.display = 'none';
    document.getElementById('statsSection').style.display = 'none';
    document.getElementById('clearBtn').style.display = 'none';

    // Resetear vista del mapa
    map.setView([20, 0], 2);

    showAlert('Mapa limpiado correctamente', 'info');
}

/**
 * Muestra un mensaje de alerta
 */
function showAlert(message, type) {
    const alertElement = document.getElementById('alertMessage');
    alertElement.textContent = message;
    alertElement.className = `alert-message show alert-${type}`;

    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        alertElement.classList.remove('show');
    }, 5000);
}
