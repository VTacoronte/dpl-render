// Cargamos "Pool" del paquete pg: gestiona las conexiones con PostgreSQL
// sin tener que abrir una conexión nueva a mano en cada consulta
const { Pool } = require("pg");

// Creamos el "pool" usando la dirección secreta de la variable DATABASE_URL,
// que hemos puesto en Render (así la contraseña NO está escrita en el código)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Lo exportamos para poder usarlo desde otros archivos (weather.js)
module.exports = pool;