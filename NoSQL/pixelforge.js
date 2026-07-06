// ============================================================
//  ██████╗ ██╗██╗  ██╗███████╗██╗     ███████╗ ██████╗ ██████╗  ██████╗ ███████╗
//  ██╔══██╗██║╚██╗██╔╝██╔════╝██║     ██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝
//  ██████╔╝██║ ╚███╔╝ █████╗  ██║     █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  
//  ██╔═══╝ ██║ ██╔██╗ ██╔══╝  ██║     ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  
//  ██║     ██║██╔╝ ██╗███████╗███████╗██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗
//  ╚═╝     ╚═╝╚═╝  ╚═╝╚══════╝╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝
// ============================================================
//  Plataforma de Videojuegos — Base de Datos MongoDB
//  Grupo G7 — Propiedades ACID | Práctica 6 Bases de Datos


// ─────────────────────────────────────────────
//  SECCIÓN 0: Seleccionar / crear la base de datos
// ─────────────────────────────────────────────
 // use pixelforge

// ─────────────────────────────────────────────
//  SECCIÓN 1: Colección ITEMS
//  FLEXIBILIDAD DE ESQUEMA: cada tipo de ítem
//  tiene campos distintos — MongoDB lo permite
//  sin modificar el esquema de la colección.
// ─────────────────────────────────────────────
db.items.insertMany([

  // — ARMAS —
  {
    _id: "ITEM_001",
    nombre: "Espada del Abismo Eterno",
    tipo: "arma",
    rareza: "legendaria",
    precio: 2500,
    atributos: {
      daño_base: 320,
      velocidad_ataque: 1.8,
      elemento: "oscuridad",
      probabilidad_critico: 0.25
    },
    efectos_especiales: ["Drenar vida 5%", "Ignorar 20% de armadura"],
    requiere_nivel: 50,
    stock: 3
  },
  {
    _id: "ITEM_002",
    nombre: "Arco de la Aurora Fracturada",
    tipo: "arma",
    rareza: "épica",
    precio: 1200,
    atributos: {
      daño_base: 210,
      alcance: "largo",
      elemento: "luz",
      flechas_por_segundo: 3.2
    },
    efectos_especiales: ["Flecha explosiva 1 vez/min"],
    requiere_nivel: 35,
    stock: 7
  },
  {
    _id: "ITEM_003",
    nombre: "Daga Sombría",
    tipo: "arma",
    rareza: "rara",
    precio: 600,
    atributos: {
      daño_base: 140,
      velocidad_ataque: 3.5,
      elemento: "veneno",
      daño_por_segundo_veneno: 45
    },
    requiere_nivel: 20,
    stock: 15
  },

  // — ARMADURAS —
  {
    _id: "ITEM_004",
    nombre: "Armadura del Guardián Celestial",
    tipo: "armadura",
    rareza: "legendaria",
    precio: 3000,
    atributos: {
      defensa_base: 480,
      resistencia_magica: 0.35,
      peso: "pesada",
      bonus_vida: 800
    },
    partes: ["pecho", "brazos", "piernas", "casco"],
    requiere_nivel: 55,
    stock: 2
  },
  {
    _id: "ITEM_005",
    nombre: "Manto del Espectro",
    tipo: "armadura",
    rareza: "épica",
    precio: 1500,
    atributos: {
      defensa_base: 180,
      bonus_sigilo: 0.40,
      peso: "ligera",
      reduccion_cooldowns: 0.15
    },
    partes: ["capa", "capucha"],
    requiere_nivel: 30,
    stock: 5
  },

  // — SKINS —
  {
    _id: "ITEM_006",
    nombre: "Skin: Dragón de Neón",
    tipo: "skin",
    rareza: "legendaria",
    precio: 5000,
    cosmético: true,
    // Las skins NO tienen atributos de combate — esquema diferente
    efectos_visuales: ["Aura de fuego neón", "Rastro de partículas"],
    personaje_compatible: "todos",
    edicion_limitada: true,
    fecha_retiro: new Date("2025-12-31"),
    stock: 999
  },
  {
    _id: "ITEM_007",
    nombre: "Skin: Caballero Galáctico",
    tipo: "skin",
    rareza: "épica",
    precio: 2200,
    cosmético: true,
    efectos_visuales: ["Casco holográfico", "Escudo de estrellas"],
    personaje_compatible: "guerrero",
    edicion_limitada: false,
    stock: 999
  },

  // — CONSUMIBLES —
  {
    _id: "ITEM_008",
    nombre: "Poción de Resurrección Suprema",
    tipo: "consumible",
    rareza: "rara",
    precio: 300,
    // Los consumibles tienen campos únicos como dosis y efecto instantáneo
    efecto: "revivir con 100% de vida",
    uso: "instantáneo",
    dosis: 1,
    apilable: true,
    max_stack: 10,
    requiere_nivel: 1,
    stock: 200
  },
  {
    _id: "ITEM_009",
    nombre: "Elixir de Poder Ancestral",
    tipo: "consumible",
    rareza: "épica",
    precio: 800,
    efecto: "+50% daño durante 10 minutos",
    uso: "activación manual",
    duracion_segundos: 600,
    apilable: true,
    max_stack: 5,
    cooldown_segundos: 3600,
    stock: 80
  },
  {
    _id: "ITEM_010",
    nombre: "Pergamino de Teletransporte",
    tipo: "consumible",
    rareza: "común",
    precio: 50,
    efecto: "teletransporte a ciudad principal",
    uso: "instantáneo",
    dosis: 1,
    apilable: true,
    max_stack: 99,
    requiere_nivel: 1,
    stock: 5000
  },

  // — MONTURAS —
  {
    _id: "ITEM_011",
    nombre: "Grifo de las Tormentas",
    tipo: "montura",
    rareza: "legendaria",
    precio: 8000,
    // Las monturas tienen atributos de movimiento únicos
    velocidad_bonus: 0.60,
    puede_volar: true,
    vida_propia: 500,
    habilidades_montura: ["Vuelo rasante", "Rayo descendente"],
    requiere_nivel: 60,
    stock: 1
  },
  {
    _id: "ITEM_012",
    nombre: "Lobo Abisal",
    tipo: "montura",
    rareza: "épica",
    precio: 3500,
    velocidad_bonus: 0.45,
    puede_volar: false,
    vida_propia: 300,
    habilidades_montura: ["Carga feroz"],
    requiere_nivel: 40,
    stock: 4
  },

  // — MATERIALES DE CRAFTING —
  {
    _id: "ITEM_013",
    nombre: "Cristal de Caos",
    tipo: "material",
    rareza: "rara",
    precio: 120,
    // Los materiales tienen uso_en_crafting — campo que las otras categorías no tienen
    uso_en_crafting: ["Espada del Abismo Eterno", "Armadura del Guardián Celestial"],
    drop_de: ["Jefe del Abismo", "Dragón Caótico"],
    apilable: true,
    max_stack: 500,
    stock: 340
  },
  {
    _id: "ITEM_014",
    nombre: "Escama de Dragón Dorado",
    tipo: "material",
    rareza: "legendaria",
    precio: 950,
    uso_en_crafting: ["Armadura del Guardián Celestial"],
    drop_de: ["Dragón Dorado Anciano"],
    apilable: true,
    max_stack: 100,
    stock: 42
  },
  {
    _id: "ITEM_015",
    nombre: "Moneda de Oro PixelForge",
    tipo: "moneda_especial",
    rareza: "común",
    precio: 1,
    // Tipo de ítem completamente diferente — sin rareza de combate ni crafting
    uso: "divisa premium en tienda",
    convertible_a_monedas_normales: false,
    obtencion: ["compra real", "eventos especiales"],
    stock: 9999999
  }
])

// ─────────────────────────────────────────────
//  SECCIÓN 2: Colección JUGADORES
//  FLEXIBILIDAD DE ESQUEMA: cada jugador tiene
//  una estructura diferente según su perfil
//  (free-to-play, whale, veterano, nuevo, etc.)
// ─────────────────────────────────────────────
db.jugadores.insertMany([

  // JUGADOR 1 — Veterano con todo el inventario
  {
    _id: "PLR_001",
    username: "ShadowBlade_X",
    email: "shadow@pixelforge.com",
    nivel: 75,
    experiencia: 2850000,
    monedas: 45000,
    monedas_premium: 3200,
    fechaCreacion: new Date("2020-03-15"),
    tipo_cuenta: "premium",
    inventario: [
      { item_id: "ITEM_001", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-11-01") },
      { item_id: "ITEM_004", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-08-20") },
      { item_id: "ITEM_006", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2024-01-10") },
      { item_id: "ITEM_011", cantidad: 1, equipado: false, fecha_adquirido: new Date("2024-02-28") },
      { item_id: "ITEM_008", cantidad: 8, equipado: false, fecha_adquirido: new Date("2024-03-01") },
      { item_id: "ITEM_009", cantidad: 3, equipado: false, fecha_adquirido: new Date("2024-03-01") }
    ],
    estadisticas: {
      partidas_jugadas: 4821,
      victorias: 3102,
      muertes: 890,
      ratio_kd: 3.49,
      tiempo_jugado_horas: 1240,
      jefes_derrotados: 312
    },
    logros: [
      { id: "ACH_001", nombre: "Leyenda Viviente",     fecha: new Date("2022-05-10") },
      { id: "ACH_002", nombre: "Coleccionista Supremo",fecha: new Date("2023-01-15") },
      { id: "ACH_003", nombre: "El Último de Pie",     fecha: new Date("2023-07-22") }
    ],
    guild: { id: "GLD_001", nombre: "Orden del Abismo", rango: "líder" },
    configuracion: { idioma: "es", servidor: "SA-1", notificaciones: true },
    suscripcion: { tipo: "anual", vence: new Date("2025-03-15"), beneficios: ["x2 XP", "items mensuales"] }
  },

  // JUGADOR 2 — Whale (gasta mucho dinero real)
  {
    _id: "PLR_002",
    username: "CryptoKnight99",
    email: "crypto@pixelforge.com",
    nivel: 60,
    experiencia: 1500000,
    monedas: 250000,
    monedas_premium: 48000,   // mucho gasto real
    fechaCreacion: new Date("2022-06-01"),
    tipo_cuenta: "whale",
    inventario: [
      { item_id: "ITEM_006", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-12-25") },
      { item_id: "ITEM_007", cantidad: 1, equipado: false, fecha_adquirido: new Date("2023-12-25") },
      { item_id: "ITEM_011", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2024-01-01") },
      { item_id: "ITEM_001", cantidad: 1, equipado: false, fecha_adquirido: new Date("2024-02-10") },
      { item_id: "ITEM_009", cantidad: 5, equipado: false, fecha_adquirido: new Date("2024-02-15") }
    ],
    estadisticas: {
      partidas_jugadas: 820,
      victorias: 610,
      muertes: 120,
      ratio_kd: 5.08,
      tiempo_jugado_horas: 310
    },
    logros: [
      { id: "ACH_004", nombre: "Mecenas de PixelForge", fecha: new Date("2023-06-01") }
    ],
    historial_pagos: [   // campo que solo tienen los whales
      { fecha: new Date("2023-12-25"), monto_usd: 99.99, paquete: "Pack Navidad Legendario" },
      { fecha: new Date("2024-01-01"), monto_usd: 49.99, paquete: "Pack Año Nuevo" },
      { fecha: new Date("2024-02-10"), monto_usd: 199.99, paquete: "Grifo + Pack Élite" }
    ],
    guild: { id: "GLD_002", nombre: "Billeteras de Hierro", rango: "miembro" }
  },

  // JUGADOR 3 — Free-to-play (sin monedas premium, inventario básico)
  {
    _id: "PLR_003",
    username: "FreeFire_Gamer",
    email: "freefire@pixelforge.com",
    nivel: 28,
    experiencia: 185000,
    monedas: 3200,
    monedas_premium: 0,       // nunca gastó dinero real
    fechaCreacion: new Date("2023-09-10"),
    tipo_cuenta: "free",
    inventario: [
      { item_id: "ITEM_003", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-10-01") },
      { item_id: "ITEM_010", cantidad: 45, equipado: false, fecha_adquirido: new Date("2023-11-15") },
      { item_id: "ITEM_013", cantidad: 12, equipado: false, fecha_adquirido: new Date("2024-01-20") }
    ],
    estadisticas: {
      partidas_jugadas: 390,
      victorias: 142,
      muertes: 310,
      ratio_kd: 0.46
    },
    // Sin guild, sin logros especiales, sin suscripción — esquema más simple
    logros: []
  },

  // JUGADOR 4 — Speedrunner (campos únicos de categoría)
  {
    _id: "PLR_004",
    username: "VelozComoElViento",
    email: "veloz@pixelforge.com",
    nivel: 52,
    experiencia: 980000,
    monedas: 22000,
    monedas_premium: 500,
    fechaCreacion: new Date("2021-11-20"),
    tipo_cuenta: "premium",
    inventario: [
      { item_id: "ITEM_002", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-05-15") },
      { item_id: "ITEM_005", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-06-10") },
      { item_id: "ITEM_009", cantidad: 2, equipado: false, fecha_adquirido: new Date("2023-07-01") }
    ],
    estadisticas: {
      partidas_jugadas: 2100,
      victorias: 1800,
      muertes: 150,
      ratio_kd: 12.0
    },
    // Campos específicos de speedrunner — no existen en otros jugadores
    speedrun_records: [
      { mapa: "Mazmorra Oscura",    tiempo_segundos: 184, categoria: "Any%",    fecha: new Date("2023-08-10") },
      { mapa: "Torre del Caos",     tiempo_segundos: 312, categoria: "100%",    fecha: new Date("2023-09-22") },
      { mapa: "Abismo Sin Fondo",   tiempo_segundos: 97,  categoria: "Glitchless", fecha: new Date("2024-01-05") }
    ],
    logros: [
      { id: "ACH_005", nombre: "Más Rápido que la Luz", fecha: new Date("2023-08-10") }
    ],
    guild: { id: "GLD_003", nombre: "Corredores del Tiempo", rango: "capitán" }
  },

  // JUGADOR 5 — Nuevo jugador (esquema muy básico, sin inventario aún)
  {
    _id: "PLR_005",
    username: "NoobSlayer2024",
    email: "noob@pixelforge.com",
    nivel: 3,
    experiencia: 1500,
    monedas: 500,
    monedas_premium: 0,
    fechaCreacion: new Date("2024-03-01"),
    tipo_cuenta: "free",
    inventario: [],
    logros: []
    // Sin guild, sin estadísticas, sin configuración — esquema mínimo
  },

  // JUGADOR 6 — Crafter especializado
  {
    _id: "PLR_006",
    username: "AlquimistaSupremo",
    email: "alquimia@pixelforge.com",
    nivel: 45,
    experiencia: 650000,
    monedas: 67000,
    monedas_premium: 1200,
    fechaCreacion: new Date("2022-02-14"),
    tipo_cuenta: "premium",
    inventario: [
      { item_id: "ITEM_013", cantidad: 200, equipado: false, fecha_adquirido: new Date("2023-01-01") },
      { item_id: "ITEM_014", cantidad: 35,  equipado: false, fecha_adquirido: new Date("2023-06-15") },
      { item_id: "ITEM_008", cantidad: 10,  equipado: false, fecha_adquirido: new Date("2024-01-10") }
    ],
    estadisticas: {
      partidas_jugadas: 900,
      victorias: 620,
      muertes: 200,
      items_crafteados: 1432,      // campo único de crafteros
      recetas_descubiertas: 89
    },
    logros: [
      { id: "ACH_006", nombre: "El Gran Alquimista", fecha: new Date("2023-03-20") }
    ],
    recetas_desbloqueadas: [       // campo único de crafteros
      "ITEM_001", "ITEM_004", "ITEM_011"
    ],
    guild: { id: "GLD_001", nombre: "Orden del Abismo", rango: "artesano" }
  },

  // JUGADOR 7 — Streamer / Influencer
  {
    _id: "PLR_007",
    username: "PixelKing_Live",
    email: "streamer@pixelforge.com",
    nivel: 65,
    experiencia: 1900000,
    monedas: 88000,
    monedas_premium: 15000,
    fechaCreacion: new Date("2021-05-01"),
    tipo_cuenta: "partner",      // tipo único
    inventario: [
      { item_id: "ITEM_006", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-01-15") },
      { item_id: "ITEM_007", cantidad: 1, equipado: false, fecha_adquirido: new Date("2023-03-10") },
      { item_id: "ITEM_001", cantidad: 1, equipado: false, fecha_adquirido: new Date("2023-07-20") },
      { item_id: "ITEM_012", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2023-09-05") }
    ],
    estadisticas: {
      partidas_jugadas: 3200,
      victorias: 2400,
      muertes: 400,
      ratio_kd: 6.0
    },
    // Campos únicos de partner/streamer
    canal_stream: {
      plataforma: "Twitch",
      nombre: "PixelKingLive",
      seguidores: 245000,
      horas_streameadas: 820
    },
    sponsor_code: "PIXELKING10",
    logros: [
      { id: "ACH_007", nombre: "Influencer del Año",  fecha: new Date("2023-12-31") },
      { id: "ACH_001", nombre: "Leyenda Viviente",    fecha: new Date("2022-10-10") }
    ],
    guild: { id: "GLD_001", nombre: "Orden del Abismo", rango: "embajador" }
  },

  // JUGADOR 8 — PvP competitivo
  {
    _id: "PLR_008",
    username: "IronFist_PvP",
    email: "pvp@pixelforge.com",
    nivel: 70,
    experiencia: 2200000,
    monedas: 38000,
    monedas_premium: 900,
    fechaCreacion: new Date("2020-08-10"),
    tipo_cuenta: "premium",
    inventario: [
      { item_id: "ITEM_001", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2022-11-15") },
      { item_id: "ITEM_004", cantidad: 1, equipado: true,  fecha_adquirido: new Date("2022-12-01") },
      { item_id: "ITEM_009", cantidad: 5, equipado: false, fecha_adquirido: new Date("2023-01-20") },
      { item_id: "ITEM_008", cantidad: 10, equipado: false,fecha_adquirido: new Date("2023-02-10") }
    ],
    estadisticas: {
      partidas_jugadas: 5600,
      victorias: 4200,
      muertes: 700,
      ratio_kd: 6.0,
      ranking_pvp: 4,              // campo único de competitivos
      temporadas_ganadas: 3,
      torneos_ganados: 8
    },
    logros: [
      { id: "ACH_008", nombre: "Campeón de Temporada", fecha: new Date("2023-09-30") },
      { id: "ACH_009", nombre: "Invicto",              fecha: new Date("2022-06-15") }
    ],
    historial_torneos: [           // campo único de competitivos
      { torneo: "PixelCup 2022", puesto: 1, premio_usd: 500 },
      { torneo: "PixelCup 2023", puesto: 1, premio_usd: 1000 },
      { torneo: "Copa Galáctica 2023", puesto: 2, premio_usd: 300 }
    ],
    guild: { id: "GLD_004", nombre: "Los Inmortales", rango: "comandante" }
  }
])

// ─────────────────────────────────────────────
//  SECCIÓN 3: Colección HISTORIAL_COMPRAS
//  Registro de transacciones realizadas
// ─────────────────────────────────────────────
db.historialCompras.insertMany([
  {
    _id: "TXN_001",
    jugador_id: "PLR_001",
    item_id: "ITEM_001",
    cantidad: 1,
    precio_unitario: 2500,
    total: 2500,
    moneda_usada: "monedas",
    fecha: new Date("2023-11-01"),
    estado: "completada"
  },
  {
    _id: "TXN_002",
    jugador_id: "PLR_002",
    item_id: "ITEM_006",
    cantidad: 1,
    precio_unitario: 5000,
    total: 5000,
    moneda_usada: "monedas_premium",
    fecha: new Date("2023-12-25"),
    estado: "completada"
  },
  {
    _id: "TXN_003",
    jugador_id: "PLR_003",
    item_id: "ITEM_010",
    cantidad: 50,
    precio_unitario: 50,
    total: 2500,
    moneda_usada: "monedas",
    fecha: new Date("2023-11-15"),
    estado: "completada"
  }
])

// ─────────────────────────────────────────────
//  SECCIÓN 4: Colección LEADERBOARDS
//  Estilo Key-Value: playerId → score
//  Este es el ejemplo más cercano a clave-valor
//  dentro de MongoDB
// ─────────────────────────────────────────────
db.leaderboards.insertMany([
  { _id: "PLR_008", username: "IronFist_PvP",       puntos: 98500, ranking: 1, ultima_actualizacion: new Date() },
  { _id: "PLR_001", username: "ShadowBlade_X",       puntos: 92000, ranking: 2, ultima_actualizacion: new Date() },
  { _id: "PLR_007", username: "PixelKing_Live",      puntos: 87300, ranking: 3, ultima_actualizacion: new Date() },
  { _id: "PLR_004", username: "VelozComoElViento",   puntos: 81000, ranking: 4, ultima_actualizacion: new Date() },
  { _id: "PLR_002", username: "CryptoKnight99",      puntos: 74500, ranking: 5, ultima_actualizacion: new Date() },
  { _id: "PLR_006", username: "AlquimistaSupremo",   puntos: 58200, ranking: 6, ultima_actualizacion: new Date() },
  { _id: "PLR_003", username: "FreeFire_Gamer",      puntos: 22100, ranking: 7, ultima_actualizacion: new Date() },
  { _id: "PLR_005", username: "NoobSlayer2024",      puntos: 800,   ranking: 8, ultima_actualizacion: new Date() }
])

// ─────────────────────────────────────────────
//  SECCIÓN 5: Colección SESIONES_ACTIVAS
//  Estado en tiempo real de partidas en curso
// ─────────────────────────────────────────────
db.sesionesActivas.insertMany([
  {
    _id: "SES_001",
    jugador_id: "PLR_001",
    mapa: "Torre del Caos",
    inicio: new Date(),
    estado: "en_partida",
    checkpoint_actual: 7,
    xp_ganada_sesion: 4200,
    kills_sesion: 28
  },
  {
    _id: "SES_002",
    jugador_id: "PLR_008",
    mapa: "Arena PvP Galática",
    inicio: new Date(),
    estado: "en_combate_pvp",
    oponente_id: "PLR_004",
    apuesta_monedas: 500
  }
])

// =============================================================
//  SECCIÓN 6: OPERACIONES BÁSICAS — punto 4 del TP
// =============================================================

// ── 4.ii: Ver todas las bases de datos ──
// show dbs

// ── 4.iii: Cambiar a la BD ──
// use pixelforge

// ── 4.iv: Ver las colecciones creadas ──
// show collections

// ── 4.v: FLEXIBILIDAD DE ESQUEMA ──
// Buscar documentos con estructura muy diferente dentro de la misma colección:
db.jugadores.find(
  {},
  { username: 1, nivel: 1, tipo_cuenta: 1, speedrun_records: 1,
    historial_pagos: 1, canal_stream: 1, recetas_desbloqueadas: 1 }
)

// ── 4.vi.1: UPDATE — Actualizar un campo existente ──
// ShadowBlade_X ganó una batalla: +5000 XP y -1 poción
db.jugadores.updateOne(
  { _id: "PLR_001" },
  {
    $inc: { experiencia: 5000, "inventario.$[elem].cantidad": -1 },
    $set: { ultima_conexion: new Date() }
  },
  { arrayFilters: [{ "elem.item_id": "ITEM_008" }] }
)

// ── 4.vi.2a: UPDATE — Agregar un NUEVO CAMPO ──
// FreeFire_Gamer subió de nivel: agregar campo "primera_victoria_pvp"
db.jugadores.updateOne(
  { _id: "PLR_003" },
  {
    $set: {
      primera_victoria_pvp: new Date(),
      logro_reciente: "Primer Kill en PvP"
    }
  }
)

// ── 4.vi.2b: UPDATE — Agregar una NUEVA ENTRADA en un array ──
// ShadowBlade_X obtuvo un nuevo logro legendario
db.jugadores.updateOne(
  { _id: "PLR_001" },
  {
    $push: {
      logros: {
        id: "ACH_010",
        nombre: "El Coleccionista Legendario",
        fecha: new Date()
      }
    }
  }
)

// ── 4.vii: DELETE — Eliminar con condición ──
// Eliminar las sesiones activas que llevan más de 4 horas
// (aquí simulamos eliminando las que iniciaron antes de una fecha)
db.sesionesActivas.deleteMany({
  inicio: { $lt: new Date(Date.now() - 4 * 60 * 60 * 1000) }
})

// También: eliminar items sin stock
db.items.deleteMany({ stock: { $lte: 0 } })


// =============================================================
//  SECCIÓN 7: TRANSACCIONES ACID — el corazón de G7
// =============================================================
//
//  IMPORTANTE: las transacciones multi-documento requieren
//  una Replica Set activa. Para activarla en desarrollo local:
//
//  1. Detener mongod si está corriendo
//  2. Editar /etc/mongod.conf y agregar:
//       replication:
//         replSetName: "rs0"
//  3. Reiniciar: sudo mongod --config /etc/mongod.conf
//  4. En mongosh: rs.initiate()
//
//  Después de eso, los scripts de abajo corren sin problema.
// =============================================================


// ──────────────────────────────────────────────────────────────
//  TRANSACCIÓN 1: COMPRA DE UN ÍTEM
//  Demuestra: ATOMICIDAD + CONSISTENCIA + DURABILIDAD
// ──────────────────────────────────────────────────────────────
//
//  Operaciones atómicas:
//   1. Restar monedas del jugador     → jugadores
//   2. Decrementar stock del ítem     → items
//   3. Agregar ítem al inventario     → jugadores
//   4. Registrar la transacción       → historialCompras
//
//  Si CUALQUIERA falla → ROLLBACK de todo (atomicidad)
//  Nunca quedará el dinero restado sin el ítem en inventario.

async function comprarItem(jugadorId, itemId, cantidad) {
  const session = db.getMongo().startSession()
  session.startTransaction({
    readConcern:  { level: "snapshot" },   // Aislamiento: lee estado estable
    writeConcern: { w: "majority" }        // Durabilidad: confirma en mayoría
  })

  try {
    // Paso 1: Obtener datos actuales
    const item    = db.items.findOne({ _id: itemId }, { session })
    const jugador = db.jugadores.findOne({ _id: jugadorId }, { session })

    if (!item)    throw new Error("ITEM_NO_ENCONTRADO")
    if (!jugador) throw new Error("JUGADOR_NO_ENCONTRADO")

    const costoTotal = item.precio * cantidad

    // Paso 2: Validar CONSISTENCIA antes de operar
    if (jugador.monedas < costoTotal)
      throw new Error(`FONDOS_INSUFICIENTES: necesita ${costoTotal}, tiene ${jugador.monedas}`)

    if (item.stock < cantidad)
      throw new Error(`STOCK_INSUFICIENTE: quedan ${item.stock} unidades`)

    // Paso 3: Restar monedas al jugador
    db.jugadores.updateOne(
      { _id: jugadorId },
      { $inc: { monedas: -costoTotal } },
      { session }
    )

    // Paso 4: Decrementar stock
    db.items.updateOne(
      { _id: itemId },
      { $inc: { stock: -cantidad } },
      { session }
    )

    // Paso 5: Agregar ítem al inventario del jugador
    db.jugadores.updateOne(
      { _id: jugadorId },
      {
        $push: {
          inventario: {
            item_id: itemId,
            cantidad: cantidad,
            equipado: false,
            fecha_adquirido: new Date()
          }
        }
      },
      { session }
    )

    // Paso 6: Registrar en historial
    db.historialCompras.insertOne(
      {
        jugador_id:      jugadorId,
        item_id:         itemId,
        cantidad:        cantidad,
        precio_unitario: item.precio,
        total:           costoTotal,
        moneda_usada:    "monedas",
        fecha:           new Date(),
        estado:          "completada"
      },
      { session }
    )

    // COMMIT — todo o nada
    session.commitTransaction()
    print(`✅ Compra exitosa: ${jugador.username} compró ${cantidad}x "${item.nombre}" por ${costoTotal} monedas`)

  } catch (error) {
    // ROLLBACK — si algo falla, nada persiste
    session.abortTransaction()
    print(`❌ Transacción abortada: ${error.message}`)
    print("   Estado de la BD restaurado completamente.")
  } finally {
    session.endSession()
  }
}

// Prueba EXITOSA: FreeFire_Gamer compra 2 pergaminos (tiene 3200 monedas, cuesta 100)
comprarItem("PLR_003", "ITEM_010", 2)

// Prueba FALLIDA (fondos insuficientes): NoobSlayer quiere comprar la Espada del Abismo (2500 monedas, tiene 500)
comprarItem("PLR_005", "ITEM_001", 1)


// ──────────────────────────────────────────────────────────────
//  TRANSACCIÓN 2: TRANSFERENCIA DE ÍTEM ENTRE JUGADORES
//  Demuestra: ATOMICIDAD + AISLAMIENTO
// ──────────────────────────────────────────────────────────────
//
//  Escenario: ShadowBlade_X le vende su Daga Sombría
//  a FreeFire_Gamer por 400 monedas (precio de mercado privado).
//
//  Operaciones atómicas:
//   1. Quitar ítem del inventario de PLR_001
//   2. Sumar monedas a PLR_001 (recibe pago)
//   3. Restar monedas a PLR_003 (paga)
//   4. Agregar ítem al inventario de PLR_003
//
//  AISLAMIENTO: si otro jugador intenta leer el inventario
//  de PLR_001 durante la transacción, no verá el estado
//  intermedio (ítem sacado pero plata no recibida aún).

async function transferirItem(vendedorId, compradorId, itemId, precio) {
  const session = db.getMongo().startSession()
  session.startTransaction({
    readConcern:  { level: "snapshot" },
    writeConcern: { w: "majority" }
  })

  try {
    const comprador = db.jugadores.findOne({ _id: compradorId }, { session })
    const vendedor  = db.jugadores.findOne({ _id: vendedorId  }, { session })

    if (comprador.monedas < precio)
      throw new Error("FONDOS_INSUFICIENTES")

    const tieneItem = vendedor.inventario.some(i => i.item_id === itemId)
    if (!tieneItem)
      throw new Error("VENDEDOR_NO_POSEE_EL_ITEM")

    // Quitar ítem del vendedor
    db.jugadores.updateOne(
      { _id: vendedorId },
      { $pull:  { inventario: { item_id: itemId } },
        $inc:   { monedas: precio } },
      { session }
    )

    // Dar ítem al comprador y cobrarle
    db.jugadores.updateOne(
      { _id: compradorId },
      { $push: { inventario: { item_id: itemId, cantidad: 1,
                               equipado: false, fecha_adquirido: new Date() } },
        $inc:  { monedas: -precio } },
      { session }
    )

    // Registrar en historial
    db.historialCompras.insertOne(
      {
        tipo:         "transferencia_p2p",
        vendedor_id:  vendedorId,
        comprador_id: compradorId,
        item_id:      itemId,
        precio:       precio,
        fecha:        new Date(),
        estado:       "completada"
      },
      { session }
    )

    session.commitTransaction()
    print(`✅ Transferencia exitosa: ${vendedor.username} → ${comprador.username} | Item: ${itemId} | Precio: ${precio}`)

  } catch (error) {
    session.abortTransaction()
    print(`❌ Transferencia abortada: ${error.message}`)
  } finally {
    session.endSession()
  }
}

// ShadowBlade_X le vende ITEM_003 a FreeFire_Gamer por 400 monedas
transferirItem("PLR_001", "PLR_003", "ITEM_003", 400)


// ──────────────────────────────────────────────────────────────
//  TRANSACCIÓN 3: GUARDADO ATÓMICO DE PROGRESO DE PARTIDA
//  Demuestra: ATOMICIDAD + DURABILIDAD
// ──────────────────────────────────────────────────────────────
//
//  Escenario: VelozComoElViento terminó un run de speedrun.
//  Hay que:
//   1. Sumar XP ganada
//   2. Subir de nivel si corresponde
//   3. Desbloquear logro si batió su récord
//   4. Actualizar leaderboard
//   5. Cerrar la sesión activa
//
//  DURABILIDAD: una vez el commit confirma, aunque el servidor
//  se caiga en ese momento, el progreso persiste (WAL / journal).

async function guardarProgresoPartida(jugadorId, xpGanada, nuevoRecord) {
  const session = db.getMongo().startSession()
  session.startTransaction({ writeConcern: { w: "majority" } })

  try {
    const jugador = db.jugadores.findOne({ _id: jugadorId }, { session })

    const xpNueva     = jugador.experiencia + xpGanada
    const nivelNuevo  = Math.floor(xpNueva / 50000) + 1   // fórmula simple
    const subioNivel  = nivelNuevo > jugador.nivel

    const updateJugador = {
      $inc: { experiencia: xpGanada, puntos_leaderboard: 1200 },
      $set: { nivel: nivelNuevo }
    }

    // Si batió récord, agregar logro
    if (nuevoRecord) {
      updateJugador.$push = {
        speedrun_records: {
          mapa: "Torre del Caos",
          tiempo_segundos: nuevoRecord,
          categoria: "Any%",
          fecha: new Date()
        },
        logros: {
          id: "ACH_011",
          nombre: "Nuevo Récord Mundial",
          fecha: new Date()
        }
      }
    }

    db.jugadores.updateOne({ _id: jugadorId }, updateJugador, { session })

    // Actualizar leaderboard (+1200 puntos)
    db.leaderboards.updateOne(
      { _id: jugadorId },
      { $inc: { puntos: 1200 }, $set: { ultima_actualizacion: new Date() } },
      { session }
    )

    // Cerrar sesión activa
    db.sesionesActivas.deleteOne({ jugador_id: jugadorId }, { session })

    session.commitTransaction()
    print(`✅ Progreso guardado: ${jugador.username}`)
    if (subioNivel) print(`   ⭐ ¡SUBIÓ AL NIVEL ${nivelNuevo}!`)
    if (nuevoRecord) print(`   🏆 ¡NUEVO RÉCORD: ${nuevoRecord}s!`)

  } catch (error) {
    session.abortTransaction()
    print(`❌ Error guardando progreso: ${error.message}`)
  } finally {
    session.endSession()
  }
}

// VelozComoElViento termina una partida con un nuevo récord de 175 segundos
guardarProgresoPartida("PLR_004", 12000, 175)


// =============================================================
//  SECCIÓN 8: CONSULTAS INTERESANTES para la demo
// =============================================================

// ── Q1: Top 3 del leaderboard ──
print("\n🏆 TOP 3 LEADERBOARD:")
db.leaderboards.find().sort({ puntos: -1 }).limit(3).forEach(p =>
  print(`  #${p.ranking} ${p.username}: ${p.puntos} pts`)
)

// ── Q2: Items legendarios disponibles con stock ──
print("\n⚔️  ITEMS LEGENDARIOS EN STOCK:")
db.items.find(
  { rareza: "legendaria", stock: { $gt: 0 } },
  { nombre: 1, precio: 1, stock: 1, tipo: 1 }
).forEach(i => print(`  [${i.tipo}] ${i.nombre} — ${i.precio} monedas | Stock: ${i.stock}`))

// ── Q3: Jugadores con más de 1000 horas jugadas ──
print("\n👑 VETERANOS (+1000 horas):")
db.jugadores.find(
  { "estadisticas.tiempo_jugado_horas": { $gt: 1000 } },
  { username: 1, nivel: 1, "estadisticas.tiempo_jugado_horas": 1 }
)

// ── Q4: Jugadores que tienen el item ITEM_001 en inventario ──
print("\n🗡️  PORTADORES DE LA ESPADA DEL ABISMO ETERNO:")
db.jugadores.find(
  { "inventario.item_id": "ITEM_001" },
  { username: 1, nivel: 1 }
)

// ── Q5: Valor total del inventario de un jugador (Aggregation) ──
print("\n💰 VALOR TOTAL DEL INVENTARIO DE ShadowBlade_X:")
db.jugadores.aggregate([
  { $match: { _id: "PLR_001" } },
  { $unwind: "$inventario" },
  { $lookup: {
      from:         "items",
      localField:   "inventario.item_id",
      foreignField: "_id",
      as:           "item_detalle"
  }},
  { $unwind: "$item_detalle" },
  { $group: {
      _id:         "$_id",
      username:    { $first: "$username" },
      valor_total: { $sum: { $multiply: ["$inventario.cantidad", "$item_detalle.precio"] } }
  }}
])

// ── Q6: Distribución de jugadores por tipo de cuenta ──
print("\n📊 DISTRIBUCIÓN POR TIPO DE CUENTA:")
db.jugadores.aggregate([
  { $group: { _id: "$tipo_cuenta", cantidad: { $sum: 1 } } },
  { $sort:  { cantidad: -1 } }
])