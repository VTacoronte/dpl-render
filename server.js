// Cargamos Express, la "caja de herramientas" para crear la web con Node.js
const express = require("express");

// Cargamos nuestro archivo weather.js, que muestra el tiempo
const weather = require("./weather");

// Creamos la aplicación
const app = express();

// Ruta principal "/": contesta con un JSON para saber que la app funciona
app.get("/", (req, res) => {
  res.json({
    app: "API DPL",
    status: "OK",
    time: new Date().toISOString() // fecha y hora actual
  });
});

// Ruta "/weather": muestra la página del tiempo
app.get("/weather", weather);

// Puerto: Render nos da uno en la variable PORT; en nuestro PC usamos el 3001
const PORT = process.env.PORT || 3001;

// Escuchamos en 0.0.0.0 para que Render pueda llegar a nuestra app desde fuera
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Escuchando en el puerto ${PORT}`);
});