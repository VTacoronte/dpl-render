// Cargamos la conexión con PostgreSQL que preparamos en db.js
const pool = require("./db");

module.exports = async (req, res) => {
  try {
    // 1. Pedimos el tiempo a la API del centro
    const url = "https://meteo.ciclofp.es/dpl/";
    const respuesta = await fetch(url);

    // Si la API falla, saltamos al "catch"
    if (!respuesta.ok) {
      throw new Error(`Error al consultar la API meteorológica: HTTP ${respuesta.status}`);
    }

    const datos = await respuesta.json();
    const tiempo = datos.current;

    // 2. Creamos la tabla "visitas" solo si todavía no existe
    //    id: número que sube solo | fecha: cuándo fue la visita | ruta: qué página
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visitas (
        id SERIAL PRIMARY KEY,
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ruta VARCHAR(100) NOT NULL
      )
    `);

    // 3. Guardamos esta visita en la tabla ($1 se sustituye por "/weather")
    await pool.query(
      "INSERT INTO visitas (ruta) VALUES ($1)",
      ["/weather"]
    );

    // 4. Contamos cuántas visitas hay en total
    const resultado = await pool.query(
      "SELECT COUNT(*) AS total FROM visitas"
    );
    const visitas = resultado.rows[0].total;

    // 5. Hora de la consulta, en horario de Canarias
    const consulta = new Date().toLocaleString("es-ES", {
      timeZone: "Atlantic/Canary"
    });

    // 6. Enviamos la página con el tiempo y el contador
    res.send(`
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>El tiempo - DPL</title>
<style>
body { font-family: Arial, sans-serif; background: #eef3f8; text-align: center; padding: 50px 15px; }
.tarjeta { background: white; max-width: 450px; margin: auto; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px #0002; }
h1 { color: #24578a; }
.temperatura { font-size: 55px; color: #e67e22; font-weight: bold; }
.visitas { margin-top: 20px; padding: 15px; background: #eef3f8; border-radius: 10px; color: #24578a; font-size: 20px; }
.pie { font-size: 13px; color: #666; margin-top: 20px; }
a { color: #24578a; }
</style>
</head>
<body>
<div class="tarjeta">
<h1>El tiempo en Las Palmas - Render</h1>
<div class="temperatura">${tiempo.temperature_2m} °C</div>
<p>Humedad: ${tiempo.relative_humidity_2m} %</p>
<p>Viento: ${tiempo.wind_speed_10m} km/h</p>
<p>Datos meteorológicos: ${tiempo.time}</p>
<p>Consulta realizada: ${consulta}</p>
<div class="visitas">Visitas registradas: <strong>${visitas}</strong></div>
<hr>
<p class="pie">
Aplicación Node.js + Express + PostgreSQL<br>
Desplegada en Render<br>
Datos meteorológicos: Open-Meteo
</p>
<a href="/">Volver al inicio</a>
</div>
</body>
</html>
`);
  } catch (error) {
    // Si algo falla, lo apuntamos en los Logs de Render y avisamos
    console.error(error);
    res.status(500).send("No se pudo obtener la información meteorológica o registrar la visita.");
  }
};