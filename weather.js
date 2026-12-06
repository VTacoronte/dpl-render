// Este archivo muestra una página con el tiempo de Las Palmas de Gran Canaria
module.exports = async (req, res) => {
  try {
    // API del centro, que consulta Open-Meteo por nosotros
    // (así evitamos límites de las IP compartidas de Render)
    const url = "https://meteo.ciclofp.es/dpl/";

    // Pedimos los datos y esperamos la respuesta
    const respuesta = await fetch(url);

    // Si la API falla, saltamos al "catch"
    if (!respuesta.ok) {
      throw new Error("Error al consultar Open-Meteo");
    }

    // Convertimos la respuesta en un objeto que podemos leer
    const datos = await respuesta.json();
    const tiempo = datos.current;

    // Hora de la consulta, en horario de Canarias
    const consulta = new Date().toLocaleString("es-ES", {
      timeZone: "Atlantic/Canary"
    });

    // Enviamos una página HTML con los datos
    res.send(`
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>El tiempo - DPL</title>
<style>
body { font-family: Arial, sans-serif; background: #eef3f8; text-align: center; padding: 50px; }
.tarjeta { background: white; max-width: 450px; margin: auto; padding: 30px; border-radius: 15px; box-shadow: 0 4px 15px #0002; }
h1 { color: #24578a; }
.temperatura { font-size: 55px; color: #e67e22; }
</style>
</head>
<body>
<div class="tarjeta">
<h1>El tiempo en Las Palmas</h1>
<div class="temperatura">${tiempo.temperature_2m} °C</div>
<p>Humedad: ${tiempo.relative_humidity_2m} %</p>
<p>Viento: ${tiempo.wind_speed_10m} km/h</p>
<p>Datos meteorológicos: ${tiempo.time}</p>
<p>Consulta realizada: ${consulta}</p>
<hr>
<p>Aplicación Node.js - DPL</p>
<a href="/">Volver al inicio</a>
</div>
</body>
</html>
`);
  } catch (error) {
    // Si algo falla, lo apuntamos y avisamos al usuario
    console.error(error);
    res.status(502).send("No se pudo obtener el tiempo meteorológico");
  }
};