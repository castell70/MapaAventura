import * as L from 'leaflet';

document.addEventListener('DOMContentLoaded', () => {
    const infoBox = document.getElementById('info-box');
    const infoBoxName = document.getElementById('info-box-name');
    const infoBoxDescription = document.getElementById('info-box-description');
    const downloadBtn = document.getElementById('download-btn');
    const downloadCsvBtn = document.getElementById('download-csv-btn');
    const uploadCsvBtn = document.getElementById('upload-csv-btn');
    const csvFileInput = document.getElementById('csv-file-input');
    const helpButton = document.getElementById('help-button');
    const helpModal = document.getElementById('help-modal');
    const closeButton = helpModal.querySelector('.close-button');
    const toastContainer = document.getElementById('toast-container'); // Get toast container

    let currentPoiData = null;
    let map = null;
    let markers = [];
    let currentCategory = 'all';
    let anchoredPoiMarker = null; // Marker that has the info box anchored (if any)

    // Close button inside info box to un-anchor
    const infoCloseBtn = document.querySelector('#info-box .info-close');
    if (infoCloseBtn) {
        infoCloseBtn.addEventListener('click', () => {
            // Hide info box and clear anchored marker state
            document.getElementById('info-box').style.display = 'none';
            anchoredPoiMarker = null;
            currentPoiData = null;
            // hide close button itself
            infoCloseBtn.style.display = 'none';
        });
    }

    // Define tourist spots data with actual GPS coordinates
    const touristSpots = [
        {
            id: 'sf1',
            name: 'San Salvador',
            type: 'city',
            coords: { lat: 13.6929, lng: -89.2182 },
            description: 'Capital de El Salvador, con sitios históricos como el Palacio Nacional y la Catedral Metropolitana. Centro cultural y económico del país.'
        },
        {
            id: 'scl1',
            name: 'Lago de Coatepeque',
            type: 'lake',
            coords: { lat: 13.8667, lng: -89.5550 },
            description: 'Un hermoso lago volcánico, uno de los más bellos del mundo. Ideal para deportes acuáticos, paseos en lancha y relajación en sus orillas.'
        },
        {
            id: 'vc1',
            name: 'Volcán de Santa Ana',
            type: 'volcano',
            coords: { lat: 13.8531, lng: -89.6309 },
            description: 'El volcán más alto de El Salvador, ofrece una caminata desafiante pero gratificante con vistas espectaculares de su laguna de azufre y paisajes circundantes.'
        },
        {
            id: 'pb1',
            name: 'Playa El Tunco',
            type: 'beach',
            coords: { lat: 13.4833, lng: -89.3167 },
            description: 'Famosa por sus olas perfectas para el surf y su vibrante vida nocturna. Un destino popular para surfistas y turistas que buscan ambiente bohemio.'
        },
        {
            id: 'ta1',
            name: 'Ruta de las Flores (Apaneca)',
            type: 'attraction',
            coords: { lat: 13.8500, lng: -89.8167 },
            description: 'Un pintoresco recorrido por varios pueblos coloniales como Apaneca, Juayúa, Ataco, Nahuizalco y Salcoatitán, famosos por sus cafetales, ferias gastronómicas y artesanías.'
        },
        {
            id: 'rh1',
            name: 'Hotel Crowne Plaza',
            type: 'hotel',
            coords: { lat: 13.7000, lng: -89.2000 },
            description: 'Un moderno hotel en la zona financiera de San Salvador, ideal para viajeros de negocios y turistas que buscan comodidad y accesibilidad a la ciudad.'
        },
        {
            id: 'hr1',
            name: 'Hostal Cumbres del Volcán',
            type: 'hostel',
            coords: { lat: 13.8400, lng: -89.6200 },
            description: 'Hostal ecológico con vistas al volcán de Santa Ana, perfecto para mochileros y aventureros que buscan explorar la naturaleza circundante.'
        },
        {
            id: 'rs1',
            name: 'Restaurante Suchitoto',
            type: 'restaurant',
            coords: { lat: 13.9389, lng: -88.9328 },
            description: 'Restaurante con especialidades locales y vistas panorámicas al Lago de Suchitlán, en el encantador pueblo colonial de Suchitoto.'
        },
        {
            id: 'pl1',
            name: 'Parque Nacional El Imposible',
            type: 'park',
            coords: { lat: 13.8167, lng: -89.9833 },
            description: 'El parque nacional más grande de El Salvador, un santuario de vida silvestre con senderos para caminatas, cascadas y una rica biodiversidad.'
        },
        {
            id: 'ru1',
            name: 'Ruinas de Tazumal',
            type: 'ruins',
            coords: { lat: 13.9794, lng: -89.6758 },
            description: 'Importante sitio arqueológico maya en Chalchuapa, que muestra la historia precolombina de El Salvador con impresionantes estructuras piramidales.'
        },
        {
            id: 'pb2',
            name: 'Playa El Zonte',
            type: 'beach',
            coords: { lat: 13.4944, lng: -89.5222 },
            description: 'Playa tranquila ideal para el surf principiante e intermedio, conocida por su ambiente relajado y comunidad local acogedora.'
        },
        {
            id: 'vc2',
            name: 'Volcán de Izalco',
            type: 'volcano',
            coords: { lat: 13.8131, lng: -89.6331 },
            description: 'Conocido como el "Faro del Pacífico", este volcán joven ofrece una caminata moderada con vistas impresionantes del paisaje volcánico.'
        },
        {
            id: 'su1',
            name: 'Suchitoto',
            type: 'city',
            coords: { lat: 13.9389, lng: -88.9328 },
            description: 'Encantador pueblo colonial con arquitectura preservada, arte local y vistas al Lago de Suchitlán. Centro cultural y artístico de El Salvador.'
        },
        {
            id: 'pb3',
            name: 'Costa del Sol',
            type: 'beach',
            coords: { lat: 13.3500, lng: -88.8167 },
            description: 'Hermosa playa con resorts, restaurantes y actividades acuáticas. Popular destino para familias y turistas que buscan relajación costera.'
        },
        {
            id: 'ru2',
            name: 'Ruinas de Joya de Cerén',
            type: 'ruins',
            coords: { lat: 13.8306, lng: -89.3608 },
            description: 'Conocida como la "Pompeya de América", este sitio arqueológico preserva una aldea maya sepultada por ceniza volcánica.'
        },
        {
            id: 'sl1',
            name: 'Lago de Suchitlán',
            type: 'lake',
            coords: { lat: 13.9500, lng: -88.9167 },
            description: 'Lago artificial más grande de El Salvador, popular para paseos en lancha, pesca y observación de aves.'
        },
        // --- Nuevos datos solicitados ---
        // Ciudades principales de El Salvador
        { id: 'city_sa', name: 'Santa Ana', type: 'city', coords: { lat: 13.9833, lng: -89.5500 }, description: 'La segunda ciudad más grande de El Salvador, conocida por su centro histórico y la cercanía al Volcán de Santa Ana.' },
        { id: 'city_sm', name: 'San Miguel', type: 'city', coords: { lat: 13.4833, lng: -88.1833 }, description: 'Importante ciudad en el este de El Salvador, famosa por su carnaval y su vibrante vida comercial.' },
        { id: 'city_sons', name: 'Sonsonate', type: 'city', coords: { lat: 13.7236, lng: -89.7219 }, description: 'Ciudad colonial con rica historia y cultura, puerta de entrada a la Ruta de las Flores.' },
        { id: 'city_ah', name: 'Ahuachapán', type: 'city', coords: { lat: 13.9167, lng: -89.8333 }, description: 'Ciudad occidental, conocida por sus ausoles (fumarolas geotérmicas) y su clima fresco.' },
        { id: 'city_usu', name: 'Usulután', type: 'city', coords: { lat: 13.3442, lng: -88.4417 }, description: 'Ciudad en la zona oriental, cerca de playas y humedales, con importancia agrícola.' },
        { id: 'city_lau', name: 'La Unión', type: 'city', coords: { lat: 13.3333, lng: -87.8333 }, description: 'Puerto importante en el Golfo de Fonseca, con potencial turístico y bellas islas.' },
        { id: 'city_chal', name: 'Chalatenango', type: 'city', coords: { lat: 14.0333, lng: -89.0500 }, description: 'Ciudad en el norte, rodeada de montañas y ríos, con un clima más fresco.' },

        // Restaurantes ampliados por cada ciudad importante (se añadieron entradas adicionales)
        // San Salvador (varios adicionales; incluye locales reconocidos en la capital)
        { id: 'rest_ss_2', name: 'La Pampa Argentina (SS)', type: 'restaurant', coords: { lat: 13.6890, lng: -89.2300 }, description: 'Famoso restaurante de carnes al estilo argentino en San Salvador.' },
        { id: 'rest_ss_3', name: 'El Zócalo (SS)', type: 'restaurant', coords: { lat: 13.6950, lng: -89.2100 }, description: 'Restaurante de comida salvadoreña con ambiente tradicional en la capital.' },
        { id: 'rest_ss_4', name: 'Kamakura (SS)', type: 'restaurant', coords: { lat: 13.7020, lng: -89.2250 }, description: 'Restaurante japonés en San Salvador, popular por su sushi y platos asiáticos.' },
        { id: 'rest_ss_5', name: 'Bistro 301 (SS)', type: 'restaurant', coords: { lat: 13.7050, lng: -89.2150 }, description: 'Cocina internacional en un ambiente moderno en San Salvador.' },
        { id: 'rest_ss_6', name: 'Cafe Galería (SS)', type: 'restaurant', coords: { lat: 13.6945, lng: -89.2205 }, description: 'Cafetería y galería con menú ligero y propuesta cultural en San Salvador.' },

        // Santa Ana (ampliado)
        { id: 'rest_sa_1', name: 'Pupusería La Ceiba (SA)', type: 'restaurant', coords: { lat: 13.9900, lng: -89.5550 }, description: 'Una de las pupuserías más conocidas en Santa Ana.' },
        { id: 'rest_sa_2', name: 'Don Li (SA)', type: 'restaurant', coords: { lat: 13.9850, lng: -89.5450 }, description: 'Restaurante de comida china en Santa Ana.' },
        { id: 'rest_sa_3', name: 'Simmer Down (SA)', type: 'restaurant', coords: { lat: 13.9780, lng: -89.5600 }, description: 'Cafetería y restaurante con ambiente relajado en Santa Ana.' },
        { id: 'rest_sa_4', name: 'El Charrua (SA)', type: 'restaurant', coords: { lat: 13.9800, lng: -89.5400 }, description: 'Restaurante de carnes y parrilladas en Santa Ana.' },
        { id: 'rest_sa_5', name: 'La Giralda (SA)', type: 'restaurant', coords: { lat: 13.9820, lng: -89.5500 }, description: 'Restaurante tradicional con comida salvadoreña en Santa Ana.' },
        { id: 'rest_sa_6', name: 'Café Central (SA)', type: 'restaurant', coords: { lat: 13.9875, lng: -89.5490 }, description: 'Café y restaurante céntrico con platillos tradicionales y opciones modernas.' },

        // San Miguel (ampliado)
        { id: 'rest_sm_1', name: 'Restaurante El Carbonero (SM)', type: 'restaurant', coords: { lat: 13.4800, lng: -88.1750 }, description: 'Restaurante famoso por su carne asada en San Miguel.' },
        { id: 'rest_sm_2', name: 'Pupuseria Tipica (SM)', type: 'restaurant', coords: { lat: 13.4850, lng: -88.1800 }, description: 'Pupusería local con sabor auténtico en San Miguel.' },
        { id: 'rest_sm_3', name: 'Don Pollo (SM)', type: 'restaurant', coords: { lat: 13.4900, lng: -88.1850 }, description: 'Cadena de pollo frito muy popular en San Miguel.' },
        { id: 'rest_sm_4', name: 'La Casona (SM)', type: 'restaurant', coords: { lat: 13.4820, lng: -88.1900 }, description: 'Restaurante con variada gastronomía en San Miguel.' },
        { id: 'rest_sm_5', name: 'La Curva (SM)', type: 'restaurant', coords: { lat: 13.4880, lng: -88.1700 }, description: 'Restaurante de mariscos y comida internacional en San Miguel.' },
        { id: 'rest_sm_6', name: 'Café La Parroquia (SM)', type: 'restaurant', coords: { lat: 13.4835, lng: -88.1805 }, description: 'Cafetería y restaurante con ambiente tradicional en el centro de San Miguel.' },

        // Sonsonate (ampliado)
        { id: 'rest_sons_1', name: 'El Patio (Sonsonate)', type: 'restaurant', coords: { lat: 13.7250, lng: -89.7200 }, description: 'Comida local y ambiente agradable en Sonsonate.' },
        { id: 'rest_sons_2', name: 'Comedor La Bendicion (Sonsonate)', type: 'restaurant', coords: { lat: 13.7200, lng: -89.7250 }, description: 'Cocina casera salvadoreña en Sonsonate.' },
        { id: 'rest_sons_3', name: 'Pizza Nostra (Sonsonate)', type: 'restaurant', coords: { lat: 13.7280, lng: -89.7150 }, description: 'Pizzería popular en Sonsonate.' },
        { id: 'rest_sons_4', name: 'Carnes a la Parrilla (Sonsonate)', type: 'restaurant', coords: { lat: 13.7180, lng: -89.7100 }, description: 'Especialistas en carnes asadas en Sonsonate.' },
        { id: 'rest_sons_5', name: 'Los Almendros (Sonsonate)', type: 'restaurant', coords: { lat: 13.7300, lng: -89.7300 }, description: 'Restaurante tradicional con amplia oferta en Sonsonate.' },
        { id: 'rest_sons_6', name: 'Cafe Las Chaguitas (Sonsonate)', type: 'restaurant', coords: { lat: 13.7260, lng: -89.7225 }, description: 'Café local con desayunos y platos ligeros.' },

        // Ahuachapán (ampliado)
        { id: 'rest_ah_1', name: 'Cafe Arriba (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9180, lng: -89.8350 }, description: 'Cafetería y restaurante con buen café y postres en Ahuachapán.' },
        { id: 'rest_ah_2', name: 'Restaurante Tipico (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9150, lng: -89.8300 }, description: 'Comida salvadoreña auténtica en Ahuachapán.' },
        { id: 'rest_ah_3', name: 'Pollo Campestre (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9200, lng: -89.8400 }, description: 'Cadena de pollo frito con sede en Ahuachapán.' },
        { id: 'rest_ah_4', name: 'Donde Juan (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9100, lng: -89.8250 }, description: 'Restaurante familiar con variedad de platos en Ahuachapán.' },
        { id: 'rest_ah_5', name: 'La Estancia (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9220, lng: -89.8380 }, description: 'Restaurante con especialidades locales e internacionales en Ahuachapán.' },
        { id: 'rest_ah_6', name: 'Café del Parque (Ahuachapán)', type: 'restaurant', coords: { lat: 13.9160, lng: -89.8320 }, description: 'Pequeño café y restaurante cerca del parque central de Ahuachapán.' },

        // 5 hostales por cada ciudad importante
        // San Salvador (4 adicionales)
        { id: 'hostel_ss_2', name: 'Hostal Casa Verde (SS)', type: 'hostel', coords: { lat: 13.6850, lng: -89.2050 }, description: 'Hostal céntrico en San Salvador con ambiente amigable.' },
        { id: 'hostel_ss_3', name: 'Hostal Boca del Tunco (SS)', type: 'hostel', coords: { lat: 13.6700, lng: -89.2200 }, description: 'Hostal económico cerca de la zona rosa en San Salvador.' },
        { id: 'hostel_ss_4', name: 'Arbol de Fuego Eco-Hostal (SS)', type: 'hostel', coords: { lat: 13.6800, lng: -89.2150 }, description: 'Hostal ecológico en San Salvador, ideal para viajeros conscientes.' },
        { id: 'hostel_ss_5', name: 'La Zona Hostel (SS)', type: 'hostel', coords: { lat: 13.6920, lng: -89.2350 }, description: 'Hostal moderno con comodidades para mochileros en San Salvador.' },
        // Santa Ana
        { id: 'hostel_sa_1', name: 'Hostal Casa Blanca (SA)', type: 'hostel', coords: { lat: 13.9870, lng: -89.5520 }, description: 'Hostal acogedor en el centro de Santa Ana.' },
        { id: 'hostel_sa_2', name: 'Hostal La Estacion (SA)', type: 'hostel', coords: { lat: 13.9790, lng: -89.5480 }, description: 'Hostal con buena ubicación y precios accesibles en Santa Ana.' },
        { id: 'hostel_sa_3', name: 'Hostal De Mi Tierra (SA)', type: 'hostel', coords: { lat: 13.9810, lng: -89.5580 }, description: 'Hostal con ambiente familiar y vistas a la ciudad en Santa Ana.' },
        { id: 'hostel_sa_4', name: 'Hostal Luna (SA)', type: 'hostel', coords: { lat: 13.9830, lng: -89.5620 }, description: 'Hostal sencillo y cómodo para explorar Santa Ana.' },
        { id: 'hostel_sa_5', name: 'Hostal Vista Hermosa (SA)', type: 'hostel', coords: { lat: 13.9750, lng: -89.5500 }, description: 'Hostal con terraza y vistas panorámicas en Santa Ana.' },
        // San Miguel
        { id: 'hostel_sm_1', name: 'Hostal Centro Historico (SM)', type: 'hostel', coords: { lat: 13.4810, lng: -88.1810 }, description: 'Hostal en el corazón del centro histórico de San Miguel.' },
        { id: 'hostel_sm_2', name: 'Hostal San Miguel Express (SM)', type: 'hostel', coords: { lat: 13.4860, lng: -88.1760 }, description: 'Hostal práctico y bien ubicado en San Miguel.' },
        { id: 'hostel_sm_3', name: 'Hostal del Sol (SM)', type: 'hostel', coords: { lat: 13.4910, lng: -88.1820 }, description: 'Hostal con buen servicio y cercanía a puntos de interés en San Miguel.' },
        { id: 'hostel_sm_4', name: 'Hostal Mi Tierra (SM)', type: 'hostel', coords: { lat: 13.4830, lng: -88.1900 }, description: 'Hostal con ambiente local y cómodo en San Miguel.' },
        { id: 'hostel_sm_5', name: 'Hostal Colonial (SM)', type: 'hostel', coords: { lat: 13.4890, lng: -88.1720 }, description: 'Hostal con encanto colonial en San Miguel.' },
        // Sonsonate
        { id: 'hostel_sons_1', name: 'Hostal Sonsonate Centro', type: 'hostel', coords: { lat: 13.7240, lng: -89.7220 }, description: 'Hostal bien ubicado para explorar el centro de Sonsonate.' },
        { id: 'hostel_sons_2', name: 'Hostal Don Memo (Sonsonate)', type: 'hostel', coords: { lat: 13.7210, lng: -89.7180 }, description: 'Hostal económico y limpio en Sonsonate.' },
        { id: 'hostel_sons_3', name: 'Hostal Colonial Rooms (Sonsonate)', type: 'hostel', coords: { lat: 13.7270, lng: -89.7170 }, description: 'Habitaciones cómodas en un entorno colonial en Sonsonate.' },
        { id: 'hostel_sons_4', name: 'Hostal El Viajero (Sonsonate)', type: 'hostel', coords: { lat: 13.7190, lng: -89.7120 }, description: 'Hostal para mochileros con buena vibra en Sonsonate.' },
        { id: 'hostel_sons_5', name: 'Hostal Vistas de Sonsonate', type: 'hostel', coords: { lat: 13.7310, lng: -89.7280 }, description: 'Hostal con vistas a la ciudad de Sonsonate.' },
        // Ahuachapán
        { id: 'hostel_ah_1', name: 'Hostal Casa Esmeralda (Ahuachapán)', type: 'hostel', coords: { lat: 13.9170, lng: -89.8360 }, description: 'Hostal con encanto y patio central en Ahuachapán.' },
        { id: 'hostel_ah_2', name: 'Hostal Termal (Ahuachapán)', type: 'hostel', coords: { lat: 13.9140, lng: -89.8310 }, description: 'Hostal cerca de los ausoles, ideal para explorar la zona termal.' },
        { id: 'hostel_ah_3', name: 'Hostal La Ruta (Ahuachapán)', type: 'hostel', coords: { lat: 13.9190, lng: -89.8410 }, description: 'Hostal perfecto para iniciar la Ruta de las Flores desde Ahuachapán.' },
        { id: 'hostel_ah_4', name: 'Hostal Ahuachapán Central', type: 'hostel', coords: { lat: 13.9110, lng: -89.8260 }, description: 'Hostal en el corazón de Ahuachapán, cerca de tiendas y restaurantes.' },
        { id: 'hostel_ah_5', name: 'Hostal El Mirador (Ahuachapán)', type: 'hostel', coords: { lat: 13.9230, lng: -89.8390 }, description: 'Hostal con vistas panorámicas a la ciudad y sus alrededores.' },

        // 5 parques famosos de El Salvador (4 adicionales)
        { id: 'park_cv', name: 'Parque Nacional Cerro Verde', type: 'park', coords: { lat: 13.8167, lng: -89.6250 }, description: 'Parte del complejo de volcanes de Santa Ana, Izalco y Coatepeque. Ideal para senderismo y vistas panorámicas.' },
        { id: 'park_wtd', name: 'Parque Nacional Walter Thilo Deininger', type: 'park', coords: { lat: 13.5280, lng: -89.3780 }, description: 'Parque costero con senderos, acantilados y acceso a playas vírgenes.' },
        { id: 'park_mc', name: 'Parque Nacional Montecristo', type: 'park', coords: { lat: 14.4167, lng: -89.3750 }, description: 'Bosque nebuloso trinacional, hogar de una rica biodiversidad, incluyendo el mono araña y el quetzal.' },
        { id: 'park_bi', name: 'Parque Bicentenario', type: 'park', coords: { lat: 13.7250, lng: -89.2600 }, description: 'Un gran pulmón verde en San Salvador, ideal para actividades al aire libre y deportes.' },

        // 5 volcanes principales (3 adicionales)
        { id: 'vc_ss', name: 'Volcán de San Salvador (El Boquerón)', type: 'volcano', coords: { lat: 13.7380, lng: -89.2880 }, description: 'Dominante en el paisaje de San Salvador, con el famoso cráter El Boquerón.' },
        { id: 'vc_sm', name: 'Volcán de San Miguel (Chaparrastique)', type: 'volcano', coords: { lat: 13.4333, lng: -88.2667 }, description: 'Uno de los volcanes más activos, visible desde la ciudad de San Miguel.' },
        { id: 'vc_con', name: 'Volcán de Conchagua', type: 'volcano', coords: { lat: 13.2500, lng: -87.8500 }, description: 'Ubicado en el Golfo de Fonseca, ofrece vistas espectaculares del golfo y sus islas.' },
        { id: 'vc_ilopango', name: 'Lago de Ilopango (Caldera Volcánica)', type: 'volcano', coords: { lat: 13.6667, lng: -89.0500 }, description: 'Una gran caldera volcánica ahora ocupada por el segundo lago más grande de El Salvador, con islas volcánicas.' },
        { id: 'vc_apaneca', name: 'Volcán de Apaneca (Laguna Verde)', type: 'volcano', coords: { lat: 13.8860, lng: -89.8000 }, description: 'Un volcán inactivo con una hermosa laguna verde en su cráter, parte de la Sierra Apaneca-Ilamatepec.' },
        // --- Nuevos hoteles conocidos ---
        { id: 'hotel_sheraton', name: 'Sheraton Presidente San Salvador', type: 'hotel', coords: { lat: 13.6820, lng: -89.2270 }, description: 'Hotel de lujo con servicios completos, piscina y centro de convenciones en San Salvador.' },
        { id: 'hotel_barcelo', name: 'Barceló San Salvador', type: 'hotel', coords: { lat: 13.6920, lng: -89.2300 }, description: 'Hotel moderno y sofisticado en el corazón de la zona de negocios de San Salvador.' },
        { id: 'hotel_intercontinental', name: 'Real InterContinental San Salvador', type: 'hotel', coords: { lat: 13.6980, lng: -89.2400 }, description: 'Uno de los hoteles más prestigiosos, con opciones gastronómicas y fácil acceso a atracciones.' },
        { id: 'hotel_pacificparadise', name: 'Hotel Pacific Paradise', type: 'hotel', coords: { lat: 13.3400, lng: -88.7500 }, description: 'Resort frente a la playa en Costa del Sol, ideal para vacaciones en familia y relajación.' },
        { id: 'hotel_esteroymar', name: 'Rancho Estero y Mar', type: 'hotel', coords: { lat: 13.2500, lng: -88.9200 }, description: 'Hotel y resort ecológico cerca de la playa, con enfoque en la naturaleza y actividades al aire libre.' },
        // --- Más sitios arqueológicos ---
        { id: 'ru_cihuatan', name: 'Sitio Arqueológico Cihuatán', type: 'ruins', coords: { lat: 14.0720, lng: -89.1550 }, description: 'Uno de los sitios arqueológicos postclásicos más grandes de El Salvador, con pirámides y plazas.' },
        { id: 'ru_sanandres', name: 'Sitio Arqueológico San Andrés', type: 'ruins', coords: { lat: 13.8260, lng: -89.3750 }, description: 'Antigua ciudad maya que floreció en el período Clásico, con estructuras de tierra y una impresionante pirámide.' },
        { id: 'ru_casablanca', name: 'Parque Arqueológico Casa Blanca', type: 'ruins', coords: { lat: 13.9780, lng: -89.6730 }, description: 'Un parque arqueológico con montículos piramidales y un taller de obsidiana, cerca de Tazumal.' },
        // --- Más playas ---
        { id: 'pb_elsunzal', name: 'Playa El Sunzal', type: 'beach', coords: { lat: 13.5000, lng: -89.4100 }, description: 'Conocida por sus olas largas y consistentes, ideal para surfistas de todos los niveles. Ambiente relajado y escuelas de surf.' },
        { id: 'pb_mizata', name: 'Playa Mizata', type: 'beach', coords: { lat: 13.5600, lng: -89.7800 }, description: 'Una joya escondida para el surf y la tranquilidad, con formaciones rocosas y un río que desemboca en el mar.' },
        { id: 'pb_lasflores', name: 'Playa Las Flores (La Unión)', type: 'beach', coords: { lat: 13.2800, lng: -87.8900 }, description: 'Famosa por ser una de las mejores olas de derecha en Centroamérica, atrayendo a surfistas profesionales.' },
        { id: 'pb_loscobanos', name: 'Playa Los Cóbanos', type: 'beach', coords: { lat: 13.5400, lng: -89.7900 }, description: 'Parte de un arrecife de coral, perfecta para bucear y hacer snorkel en aguas tranquilas. Ideal para familias.' },
        { id: 'pb_majagual', name: 'Playa Majagual', type: 'beach', coords: { lat: 13.4850, lng: -89.3300 }, description: 'Playa popular cerca de El Tunco, con opciones de comida y alojamiento. Buenas olas para aprender a surfear.' }
    ];

    // Enriquecer cada sitio con campos descriptivos adicionales (si no existen)
    touristSpots.forEach((s, idx) => {
        if (!s.details) {
            s.details = {
                address: `Dirección ejemplo cerca de ${s.name}`,
                phone: `+503-6${(100000 + idx).toString().slice(1)}`,
                hours: 'Lun-Dom 08:00 - 18:00',
                website: '',
                price: 'Varía según la actividad',
                tips: 'Recomendación: llevar agua, protector solar y calzado cómodo.',
                amenities: ['Estacionamiento', 'Baños', 'Restaurante'].slice(0, (idx % 3) + 1)
            };
        }
    });

    // Map POI types to colors
    const typeColorMap = {
        'restaurant': '#FF0000',
        'hotel': '#008000',
        'hostel': '#87CEEB',
        'beach': '#0000FF',
        'volcano': '#FFA500',
        'lake': '#800080',
        'attraction': '#FFFF00',
        'city': '#808080',
        'park': '#006400',
        'ruins': '#A52A2A'
    };

    // Function to show toast messages
    function showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.classList.add('toast', `toast-${type}`);
        toast.textContent = message;
        toastContainer.appendChild(toast);

        // Force reflow to enable transition
        void toast.offsetWidth; 
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            toast.classList.add('hide'); // Add hide class for fade-out animation
            toast.addEventListener('transitionend', () => {
                if (toast.classList.contains('hide')) {
                    toast.remove();
                }
            }, { once: true });
        }, duration);
    }

    function initializeMap() {
        // Initialize map centered on El Salvador
        map = L.map('map', {
            center: [13.7942, -88.8965],
            zoom: 8,
            minZoom: 7,
            maxZoom: 15
        });

        // Create a dedicated top pane for routes so route polyline and numbered markers render above other layers
        map.createPane('routePane');
        // Ensure route pane has higher z-index than markers and tile layer (tiles ~200, markers ~400 by default), use a high value
        map.getPane('routePane').style.zIndex = 650;

        // Add minimal white tile layer
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 19
        }).addTo(map);

        createPoiMarkers();
    }

    function createPoiMarkers() {
        // Clear existing markers
        markers.forEach(marker => map.removeLayer(marker));
        markers = [];

        touristSpots.forEach(spot => {
            // Create custom icon with the appropriate color
            const backgroundColor = typeColorMap[spot.type] || '#CCCCCC'; // Default to grey if type not found
            const customIcon = L.divIcon({
                className: 'custom-marker',
                html: `<div style="background-color: ${backgroundColor}; width: 18px; height: 18px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 8px rgba(0,0,0,0.6);"></div>`,
                iconSize: [18, 18],
                iconAnchor: [9, 9]
            });

            const marker = L.marker([spot.coords.lat, spot.coords.lng], {
                icon: customIcon
            }).addTo(map);

            marker.on('mouseover', (e) => {
                // Only show transient info if this marker is not anchored
                if (anchoredPoiMarker && anchoredPoiMarker === marker) return;
                currentPoiData = spot;
                infoBoxName.textContent = spot.name;
                infoBoxDescription.textContent = spot.description;

                // Ensure detailed fields are hidden for transient hover
                const details = document.getElementById('info-box-details');
                const typeEl = document.getElementById('info-box-type');
                const coordsEl = document.getElementById('info-box-coords');
                if (details) details.style.display = 'none';
                if (typeEl) typeEl.textContent = '';
                if (coordsEl) coordsEl.textContent = '';

                // Get marker's position relative to the map container
                const markerContainerPoint = map.latLngToContainerPoint(e.latlng);
                
                infoBox.style.display = 'block';
                // show close button only when anchored; keep hidden for transient hover
                const infoClose = document.querySelector('#info-box .info-close');
                if (infoClose) infoClose.style.display = 'none';

                // Use requestAnimationFrame to ensure dimensions are calculated after display block
                requestAnimationFrame(() => {
                    const infoBoxWidth = infoBox.offsetWidth;
                    const infoBoxHeight = infoBox.offsetHeight;

                    const mapContainerWidth = map.getContainer().clientWidth;
                    const mapContainerHeight = map.getContainer().clientHeight;

                    let newLeft = markerContainerPoint.x + 20; // Initial position to the right of the marker
                    let newTop = markerContainerPoint.y + 20; // Initial position below the marker

                    const padding = 15; // Padding from map edges

                    // Adjust if it goes off screen to the right
                    if (newLeft + infoBoxWidth + padding > mapContainerWidth) {
                        newLeft = markerContainerPoint.x - infoBoxWidth - 20; // Place to the left
                    }
                    // Adjust if it goes off screen to the left (e.g., if placed left initially, or after shifting)
                    if (newLeft < padding) {
                         newLeft = padding; // Clamp to left edge
                    }

                    // Adjust if it goes off screen to the bottom
                    if (newTop + infoBoxHeight + padding > mapContainerHeight) {
                        newTop = markerContainerPoint.y - infoBoxHeight - 20; // Place above
                    }
                    // Adjust if it goes off screen to the top
                    if (newTop < padding) {
                        newTop = padding; // Clamp to top edge
                    }

                    infoBox.style.left = `${newLeft}px`;
                    infoBox.style.top = `${newTop}px`;
                });
            });

            marker.on('mouseout', () => {
                // Only hide transient info if marker is not anchored
                if (anchoredPoiMarker && anchoredPoiMarker === marker) return;
                infoBox.style.display = 'none';
                currentPoiData = null;
            });

            // Click to anchor/unanchor the info box for this POI
            marker.on('click', (e) => {
                const markerContainerPoint = map.latLngToContainerPoint(e.latlng);
                // If clicking the already anchored marker, un-anchor it (toggle)
                if (anchoredPoiMarker && anchoredPoiMarker === marker) {
                    anchoredPoiMarker = null;
                    infoBox.style.display = 'none';
                    currentPoiData = null;
                    const infoClose = document.querySelector('#info-box .info-close');
                    if (infoClose) infoClose.style.display = 'none';
                    // hide details as well
                    const details = document.getElementById('info-box-details');
                    if (details) details.style.display = 'none';
                    return;
                }

                // Otherwise anchor this marker's info
                anchoredPoiMarker = marker;
                currentPoiData = spot;
                infoBoxName.textContent = spot.name;
                infoBoxDescription.textContent = spot.description;

                // Fill detailed fields so when user expands ficha they see full info
                const typeEl = document.getElementById('info-box-type');
                const coordsEl = document.getElementById('info-box-coords');
                const details = document.getElementById('info-box-details');
                if (typeEl) typeEl.textContent = `Tipo: ${spot.type.charAt(0).toUpperCase() + spot.type.slice(1)}`;
                if (coordsEl) coordsEl.textContent = `Coordenadas: ${spot.coords.lat.toFixed(5)}, ${spot.coords.lng.toFixed(5)}`;
                if (details) details.style.display = 'none'; // details hidden until user clicks "Mostrar más"

                // Position the box relative to the marker position
                infoBox.style.display = 'block';
                const infoClose = document.querySelector('#info-box .info-close');
                if (infoClose) infoClose.style.display = 'block';

                requestAnimationFrame(() => {
                    const infoBoxWidth = infoBox.offsetWidth;
                    const infoBoxHeight = infoBox.offsetHeight;

                    const mapContainerWidth = map.getContainer().clientWidth;
                    const mapContainerHeight = map.getContainer().clientHeight;

                    let newLeft = markerContainerPoint.x + 20;
                    let newTop = markerContainerPoint.y + 20;
                    const padding = 15;

                    if (newLeft + infoBoxWidth + padding > mapContainerWidth) {
                        newLeft = markerContainerPoint.x - infoBoxWidth - 20;
                    }
                    if (newLeft < padding) newLeft = padding;
                    if (newTop + infoBoxHeight + padding > mapContainerHeight) {
                        newTop = markerContainerPoint.y - infoBoxHeight - 20;
                    }
                    if (newTop < padding) newTop = padding;

                    infoBox.style.left = `${newLeft}px`;
                    infoBox.style.top = `${newTop}px`;
                });
            });

            markers.push(marker);
            marker._spotData = spot; // Store spot data on marker
        });
    }

    function filterMarkers(category) {
        currentCategory = category;
        markers.forEach(marker => {
            const spotType = marker._spotData.type;
            if (category === 'all' || spotType === category) {
                map.addLayer(marker);
            } else {
                map.removeLayer(marker);
            }
        });
        
        // Hide info box when filtering
        infoBox.style.display = 'none';
        currentPoiData = null;
    }

    // Toggle "Mostrar más" to expand/collapse the info box and show ficha completa
    downloadBtn.addEventListener('click', () => {
        if (!currentPoiData) {
            showToast('Por favor, selecciona un punto en el mapa para ver más información.', 'warning');
            return;
        }

        const isExpanded = infoBox.classList.contains('expanded');

        if (!isExpanded) {
            // Populate detailed fields
            const typeEl = document.getElementById('info-box-type');
            const coordsEl = document.getElementById('info-box-coords');
            const extraEl = document.getElementById('info-box-extra');
            const details = document.getElementById('info-box-details');

            if (typeEl) typeEl.textContent = `Tipo: ${currentPoiData.type.charAt(0).toUpperCase() + currentPoiData.type.slice(1)}`;
            if (coordsEl) coordsEl.textContent = `Coordenadas: ${currentPoiData.coords.lat.toFixed(5)}, ${currentPoiData.coords.lng.toFixed(5)}`;
            if (extraEl) {
                const det = currentPoiData.details || {};
                const websiteLine = det.website ? `<div><strong>Sitio web:</strong> <a href="${det.website}" target="_blank" rel="noopener">${det.website}</a></div>` : '';
                const amenities = det.amenities && det.amenities.length ? `<div><strong>Servicios:</strong> ${det.amenities.join(', ')}</div>` : '';
                extraEl.innerHTML = `
                    <strong>Descripción completa:</strong>
                    <div style="margin-top:6px;">${currentPoiData.description}</div>
                    <hr style="margin:8px 0;border:none;border-top:1px solid #eee;">
                    <div><strong>Dirección:</strong> ${det.address || 'No disponible'}</div>
                    <div><strong>Teléfono:</strong> ${det.phone || 'No disponible'}</div>
                    <div><strong>Horario:</strong> ${det.hours || 'No disponible'}</div>
                    ${websiteLine}
                    <div><strong>Precio:</strong> ${det.price || 'No disponible'}</div>
                    ${amenities}
                    <div style="margin-top:8px;color:#555;"><strong>Consejo:</strong> ${det.tips || ''}</div>
                `;
            }

            if (details) details.style.display = 'block';

            // Expand to show more content
            infoBox.classList.add('expanded');
            // Apply larger constraints for expanded view
            infoBox.style.maxWidth = '80vw';
            infoBox.style.maxHeight = '85vh';
            infoBox.style.overflow = 'auto';
            downloadBtn.textContent = 'Cerrar detalle';
            showToast(`Mostrando más información de "${currentPoiData.name}".`, 'info');
        } else {
            // Collapse back to default and hide details
            infoBox.classList.remove('expanded');
            infoBox.style.maxWidth = ''; // revert to CSS
            infoBox.style.maxHeight = '';
            infoBox.style.overflow = '';
            downloadBtn.textContent = 'Mostrar más';

            const details = document.getElementById('info-box-details');
            if (details) details.style.display = 'none';
            showToast(`Detalle cerrado.`, 'info');
        }
    });

    // Function to download CSV by category
    downloadCsvBtn.addEventListener('click', () => {
        const filteredSpots = currentCategory === 'all' 
            ? touristSpots 
            : touristSpots.filter(spot => spot.type === currentCategory);
        
        if (filteredSpots.length === 0) {
            showToast('No hay sitios en la categoría seleccionada para descargar.', 'warning');
            return;
        }

        const csvHeader = 'Nombre;Tipo;Latitud;Longitud;Descripción\n';
        const csvContent = filteredSpots.map(spot => 
            `"${spot.name}";"${spot.type}";"${spot.coords.lat}";"${spot.coords.lng}";"${spot.description}"`
        ).join('\n');
        
        const finalCsv = csvHeader + csvContent;
        const categoryName = currentCategory === 'all' ? 'todos' : currentCategory;
        const filename = `sitios_turisticos_${categoryName}.csv`;
        
        const blob = new Blob([finalCsv], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`CSV de la categoría "${categoryName}" descargado con éxito.`, 'success');
    });

    // Upload CSV button logic
    uploadCsvBtn.addEventListener('click', () => {
        csvFileInput.click(); // Trigger the hidden file input click
    });

    csvFileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const csvContent = e.target.result;
            parseAndAddSpotsFromCsv(csvContent);
        };
        reader.readAsText(file);
    });

    // --- Route creation UI & logic ---
    const createRouteBtn = document.getElementById('create-route-btn');
    const routeModal = document.getElementById('route-modal');
    const closeRouteButton = routeModal ? routeModal.querySelector('.close-route-button') : null;
    const routeOriginSelect = document.getElementById('route-origin');
    const routeDestinationSelect = document.getElementById('route-destination');
    const routeCategoriesContainer = document.getElementById('route-categories');
    const generateRouteBtn = document.getElementById('generate-route-btn');
    const clearRouteBtn = document.getElementById('clear-route-btn');

    // When a destination is selected in the route modal, show an expanded info "ficha"
    function showInfoCardForSpot(spot) {
        if (!spot) return;
        currentPoiData = spot;
        infoBoxName.textContent = spot.name;
        infoBoxDescription.textContent = spot.description;
        // Ensure visible and expanded like a ficha
        infoBox.classList.add('expanded');
        infoBox.style.display = 'block';
        infoBox.style.maxWidth = '420px';
        infoBox.style.maxHeight = '85vh';
        infoBox.style.overflow = 'auto';
        // Position the card near the top-right of the map container for consistent visibility
        const mapRect = map.getContainer().getBoundingClientRect();
        // Place inside map at a fixed offset from right/top
        const rightOffset = 20;
        const topOffset = 20;
        // Compute left based on map width to align to right side with offset
        const left = mapRect.width - parseInt(infoBox.style.maxWidth || '420') - rightOffset;
        infoBox.style.left = `${Math.max(12, left)}px`;
        infoBox.style.top = `${topOffset}px`;
        // Show the close button inside info-box so the user can dismiss the ficha
        const infoClose = document.querySelector('#info-box .info-close');
        if (infoClose) infoClose.style.display = 'block';
    }

    // When destination select changes, display ficha for the selected destination (or hide if cleared)
    if (routeDestinationSelect) {
        routeDestinationSelect.addEventListener('change', () => {
            const destId = routeDestinationSelect.value;
            if (!destId) {
                // Hide ficha
                infoBox.style.display = 'none';
                infoBox.classList.remove('expanded');
                currentPoiData = null;
                const infoClose = document.querySelector('#info-box .info-close');
                if (infoClose) infoClose.style.display = 'none';
                return;
            }
            const destSpot = touristSpots.find(s => s.id === destId);
            if (destSpot) {
                // If the map is not initialized yet, just prepare content; otherwise show ficha
                if (map) {
                    showInfoCardForSpot(destSpot);
                    // Optionally pan map slightly to ensure ficha and marker are comfortably visible
                    try {
                        map.panTo([destSpot.coords.lat, destSpot.coords.lng], { animate: true, duration: 0.6 });
                    } catch (e) {}
                } else {
                    currentPoiData = destSpot;
                    infoBoxName.textContent = destSpot.name;
                    infoBoxDescription.textContent = destSpot.description;
                    // prepare details so if user expands later it shows full ficha
                    const typeEl = document.getElementById('info-box-type');
                    const coordsEl = document.getElementById('info-box-coords');
                    if (typeEl) typeEl.textContent = `Tipo: ${destSpot.type.charAt(0).toUpperCase() + destSpot.type.slice(1)}`;
                    if (coordsEl) coordsEl.textContent = `Coordenadas: ${destSpot.coords.lat.toFixed(5)}, ${destSpot.coords.lng.toFixed(5)}`;
                }
            }
        });
    }

    let currentRouteLayer = null;
    let currentAnchoredMarker = null; // Marker que tiene el cuadro anclado (si existe)

    // Helper to get unique categories from typeColorMap keys (ordered)
    const allCategories = Object.keys(typeColorMap);

    function populateRouteModal() {
        // Map of internal category keys to Spanish labels
        const labelMap = {
            restaurant: 'Restaurantes',
            hotel: 'Hoteles',
            hostel: 'Hostales',
            beach: 'Playas',
            volcano: 'Volcanes',
            lake: 'Lagos',
            attraction: 'Atracciones',
            city: 'Ciudades',
            park: 'Parques',
            ruins: 'Ruinas'
        };

        // Populate categories checkboxes (labels in Spanish)
        routeCategoriesContainer.innerHTML = '';
        allCategories.forEach(cat => {
            const wrapper = document.createElement('label');
            wrapper.className = 'category-checkbox';
            const displayLabel = labelMap[cat] || cat;
            wrapper.innerHTML = `<input type="checkbox" value="${cat}"> <span style="flex:1;">${displayLabel}</span>`;
            routeCategoriesContainer.appendChild(wrapper);
        });

        // Populate origin/destination selects with cities list
        const cities = touristSpots.filter(s => s.type === 'city');
        // Add an option for "Seleccionar ciudad..."
        const makeOptions = (select) => {
            select.innerHTML = '<option value="">Seleccionar...</option>';
            cities.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.id;
                opt.textContent = c.name;
                select.appendChild(opt);
            });
        };
        makeOptions(routeOriginSelect);
        makeOptions(routeDestinationSelect);
    }

    function openRouteModal() {
        populateRouteModal();
        routeModal.style.display = 'flex';
        routeModal.setAttribute('aria-hidden', 'false');
    }

    function closeRouteModal() {
        routeModal.style.display = 'none';
        routeModal.setAttribute('aria-hidden', 'true');
    }

    if (createRouteBtn) {
        createRouteBtn.addEventListener('click', () => {
            openRouteModal();
        });
    }
    if (closeRouteButton) {
        closeRouteButton.addEventListener('click', () => closeRouteModal());
    }
    if (routeModal) {
        routeModal.addEventListener('click', (ev) => {
            if (ev.target === routeModal) closeRouteModal();
        });
    }

    // Simple route suggestion algorithm:
    // - Take selected origin and destination coordinates
    // - For each selected category (in checkbox order), find the nearest POI of that category to the previous point
    // - Create polyline through origin -> category POIs -> destination
    function findNearestSpot(fromLatLng, category, usedIds = new Set()) {
        let best = null;
        let bestDist = Infinity;
        touristSpots.forEach(s => {
            if (s.type !== category) return;
            if (usedIds.has(s.id)) return;
            const dx = s.coords.lat - fromLatLng.lat;
            const dy = s.coords.lng - fromLatLng.lng;
            const d2 = dx * dx + dy * dy;
            if (d2 < bestDist) {
                bestDist = d2;
                best = s;
            }
        });
        return best;
    }

    function generateRoute() {
        // Clear previous route
        if (currentRouteLayer) {
            map.removeLayer(currentRouteLayer);
            currentRouteLayer = null;
        }

        const originId = routeOriginSelect.value;
        const destId = routeDestinationSelect.value;
        if (!originId || !destId) {
            showToast('Por favor selecciona origen y destino.', 'warning');
            return;
        }
        if (originId === destId) {
            showToast('Origen y destino no pueden ser iguales.', 'warning');
            return;
        }

        const selectedCats = Array.from(routeCategoriesContainer.querySelectorAll('input[type="checkbox"]:checked'))
            .map(i => i.value);

        if (selectedCats.length === 0) {
            showToast('Selecciona al menos una categoría para incluir en la ruta.', 'warning');
            return;
        }

        const origin = touristSpots.find(s => s.id === originId);
        const dest = touristSpots.find(s => s.id === destId);
        if (!origin || !dest) {
            showToast('Origen o destino no encontrados.', 'error');
            return;
        }

        const usedIds = new Set();
        usedIds.add(origin.id);
        usedIds.add(dest.id);

        // Helper: compute haversine distance (km) between two lat/lng
        function haversineKm(a, b) {
            const R = 6371; // Earth radius km
            const toRad = (d) => d * Math.PI / 180;
            const dLat = toRad(b[0] - a[0]);
            const dLon = toRad(b[1] - a[1]);
            const lat1 = toRad(a[0]);
            const lat2 = toRad(b[0]);
            const sinDLat = Math.sin(dLat / 2);
            const sinDLon = Math.sin(dLon / 2);
            const aa = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon;
            const c = 2 * Math.atan2(Math.sqrt(aa), Math.sqrt(1 - aa));
            return R * c;
        }

        // Step 1: For each selected category pick the nearest spot to the ORIGIN (ensures category coverage)
        const initialSelectedSpots = [];
        selectedCats.forEach(cat => {
            const candidate = findNearestSpot({ lat: origin.coords.lat, lng: origin.coords.lng }, cat, usedIds);
            if (candidate) {
                initialSelectedSpots.push(candidate);
                usedIds.add(candidate.id);
            } else {
                console.warn(`No spot encontrado para la categoría ${cat}`);
            }
        });

        if (initialSelectedSpots.length === 0) {
            showToast('No se encontraron sitios para las categorías seleccionadas.', 'warning');
            return;
        }

        // Step 2: Reorder those selected spots into a more efficient visiting order using greedy nearest-neighbor
        const orderedSpots = [];
        let currentPos = { lat: origin.coords.lat, lng: origin.coords.lng };
        const remaining = initialSelectedSpots.slice();

        while (remaining.length > 0) {
            let bestIdx = -1;
            let bestDist = Infinity;
            remaining.forEach((s, idx) => {
                const d = haversineKm([currentPos.lat, currentPos.lng], [s.coords.lat, s.coords.lng]);
                if (d < bestDist) {
                    bestDist = d;
                    bestIdx = idx;
                }
            });
            if (bestIdx === -1) break;
            const next = remaining.splice(bestIdx, 1)[0];
            orderedSpots.push(next);
            currentPos = { lat: next.coords.lat, lng: next.coords.lng };
        }

        // Build final path: origin -> orderedSpots -> destination
        // Also build an array of spot objects corresponding to each coordinate so we can show POI info per waypoint
        const pathSpots = [];
        pathSpots.push(origin);
        orderedSpots.forEach(s => pathSpots.push(s));
        pathSpots.push(dest);

        const pathCoords = pathSpots.map(s => [s.coords.lat, s.coords.lng]);

        // Draw polyline and markers in the dedicated top pane so they remain visually on top
        currentRouteLayer = L.layerGroup();

        const poly = L.polyline(pathCoords, { color: '#1A73E8', weight: 4, opacity: 0.95, pane: 'routePane' }).addTo(currentRouteLayer);

        // For each waypoint, add a prominent numbered marker and tooltip with nearby POIs (filtered by selected categories)
        pathSpots.forEach((spot, i) => {
            const c = [spot.coords.lat, spot.coords.lng];
            const label = `${i + 1}`;
            const numIcon = L.divIcon({
                className: 'route-number-marker',
                html: `<div class="route-number-bubble">${label}</div>`,
                iconSize: [36, 36],
                iconAnchor: [18, 18]
            });

            const m = L.marker(c, { icon: numIcon, pane: 'routePane' }).addTo(currentRouteLayer);

            // Show tooltip on hover with the waypoint's own info and nearby places.
            // Nearby list is restricted to the categories selected for the route so the tooltip is relevant.
            // Build function to produce the tooltip/popup content (used for hover and click)
            const buildNearbyContent = () => {
                const lat = c[0], lng = c[1];
                const nearby = touristSpots
                    .map(s => {
                        const d = haversineKm([lat, lng], [s.coords.lat, s.coords.lng]);
                        return { s, d };
                    })
                    .filter(x => x.d <= 12) // within 12 km
                    .filter(x => {
                        if (!selectedCats || selectedCats.length === 0) return true;
                        return selectedCats.includes(x.s.type);
                    })
                    .sort((a, b) => a.d - b.d)
                    .slice(0, 6);

                let content = `<strong>${spot.name}</strong><br><em style="color:#444;">${spot.type}</em><div style="margin-top:6px;color:#333;">${spot.description}</div><hr style="margin:8px 0 8px;border:none;border-top:1px solid #eee;">`;

                if (nearby.length === 0) {
                    content += '<strong>Lugares cercanos:</strong><br><em>Ninguno en ~12 km dentro de las categorías seleccionadas</em>';
                } else {
                    content += '<strong>Lugares cercanos:</strong><br><ul style="margin:6px 0 0 18px;padding:0;">' +
                        nearby.map(x => `<li style="margin-bottom:4px;">${x.s.name} <span style="color:#666;font-size:11px;">(${x.d.toFixed(1)} km)</span></li>`).join('') +
                        '</ul>';
                }
                return content;
            };

            // Hover shows a transient tooltip unless this marker is the anchored one
            m.on('mouseover', () => {
                try {
                    if (currentAnchoredMarker === m) return; // Si está anclado, no abrir tooltip extra
                    const content = buildNearbyContent();
                    m.bindTooltip(content, {
                        className: 'route-nearby-tooltip',
                        direction: 'top',
                        offset: [0, -30],
                        sticky: false,
                        opacity: 0.98,
                        pane: 'routePane',
                        interactive: false
                    }).openTooltip();
                } catch (err) {
                    console.error('Error mostrando tooltip de ruta:', err);
                }
            });

            m.on('mouseout', () => {
                try {
                    if (currentAnchoredMarker === m) return; // Mantener el anclado si corresponde
                    m.closeTooltip();
                    m.unbindTooltip();
                } catch (err) {}
            });

            // Click anchors a persistent popup for clearer viewing; only one can be anchored at a time
            m.on('click', () => {
                try {
                    const content = buildNearbyContent();

                    // If another marker has an anchored popup, remove it first
                    if (currentAnchoredMarker && currentAnchoredMarker !== m) {
                        try {
                            currentAnchoredMarker.closePopup();
                            currentAnchoredMarker.unbindPopup();
                        } catch (e) {}
                        currentAnchoredMarker = null;
                    }

                    // If clicking the already-anchored marker, un-anchor it (toggle)
                    if (currentAnchoredMarker === m) {
                        try {
                            m.closePopup();
                            m.unbindPopup();
                        } catch (e) {}
                        currentAnchoredMarker = null;
                        return;
                    }

                    // Bind a popup (persistent) and open it; use same style class for consistency
                    m.bindPopup(content, {
                        className: 'route-nearby-tooltip',
                        closeButton: true,
                        closeOnClick: false,
                        autoClose: false,
                        pane: 'routePane',
                        minWidth: 200,
                        maxWidth: 520
                    }).openPopup();

                    currentAnchoredMarker = m;
                } catch (err) {
                    console.error('Error al anclar el cuadro informativo:', err);
                }
            });
        });

        currentRouteLayer.addTo(map);

        // Fit bounds to route
        const bounds = L.latLngBounds(pathCoords);
        map.fitBounds(bounds, { padding: [50, 50] });

        showToast('Ruta sugerida creada en el mapa (orden optimizado).', 'success');
        closeRouteModal();
    }

    function clearRoute() {
        if (currentRouteLayer) {
            map.removeLayer(currentRouteLayer);
            currentRouteLayer = null;
            showToast('Ruta limpiada.', 'info');
        } else {
            showToast('No hay ruta activa para limpiar.', 'warning');
        }
    }

    if (generateRouteBtn) {
        generateRouteBtn.addEventListener('click', generateRoute);
    }
    if (clearRouteBtn) {
        clearRouteBtn.addEventListener('click', clearRoute);
    }

    function parseAndAddSpotsFromCsv(csvContent) {
        const lines = csvContent.split('\n').filter(line => line.trim() !== '');
        if (lines.length === 0) {
            showToast('El archivo CSV está vacío.', 'error');
            return;
        }

        const header = lines[0].trim();
        const expectedHeader = 'Nombre;Tipo;Latitud;Longitud;Descripción';
        if (header !== expectedHeader) {
            showToast('Formato de encabezado CSV incorrecto. Se espera: "Nombre;Tipo;Latitud;Longitud;Descripción"', 'error');
            return;
        }

        const newSpots = [];
        for (let i = 1; i < lines.length; i++) {
            const parts = lines[i].split(';');
            if (parts.length === 5) {
                const name = parts[0].replace(/"/g, '').trim();
                const type = parts[1].replace(/"/g, '').trim();
                const lat = parseFloat(parts[2].replace(/"/g, '').trim());
                const lng = parseFloat(parts[3].replace(/"/g, '').trim());
                const description = parts[4].replace(/"/g, '').trim();

                if (name && type && !isNaN(lat) && !isNaN(lng) && description) {
                    newSpots.push({
                        id: `uploaded-${Date.now()}-${i}`, // Unique ID for uploaded spots
                        name,
                        type,
                        coords: { lat, lng },
                        description
                    });
                } else {
                    console.warn(`Saltando fila con datos inválidos: ${lines[i]}`);
                }
            } else {
                console.warn(`Saltando fila con formato incorrecto (número de columnas): ${lines[i]}`);
            }
        }

        if (newSpots.length > 0) {
            touristSpots.push(...newSpots); // Add new spots to the existing array
            createPoiMarkers(); // Re-create all markers to include new spots
            showToast(`Se cargaron ${newSpots.length} nuevos sitios con éxito.`, 'success');
            filterMarkers(currentCategory); // Re-apply current filter
        } else {
            showToast('No se encontraron sitios válidos para cargar en el archivo CSV.', 'warning');
        }
        csvFileInput.value = ''; // Reset file input
    }

    // Help button and modal logic
    helpButton.addEventListener('click', () => {
        helpModal.style.display = 'flex';
    });

    closeButton.addEventListener('click', () => {
        helpModal.style.display = 'none';
    });

    helpModal.addEventListener('click', (event) => {
        if (event.target === helpModal) {
            helpModal.style.display = 'none';
        }
    });

    // Category filter functionality
    function initializeCategoryFilter() {
        const filterButtons = document.querySelectorAll('.filter-btn');
        
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');
                
                const selectedCategory = button.dataset.category;
                filterMarkers(selectedCategory);
                showToast(`Filtrando por: ${button.textContent}`, 'info');
            });
        });
    }

    // Initialize everything
    initializeMap();
    initializeCategoryFilter();
});