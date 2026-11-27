# Personajes de Dragon Ball

Aplicación web local que consume la Dragon Ball API y muestra los personajes con imagen, nombre, KI y descripción. Está hecha con HTML, CSS y JavaScript nativo, servida por un pequeño servidor de Node sin dependencias externas.

## Requisitos

Node.js 18 o superior.

## Cómo ejecutarla

```bash
npm start
```

Después abre http://localhost:3000 en el navegador. Para usar otro puerto: `PORT=4000 npm start`.

## Funcionalidades

- Muestra imagen, nombre, KI y descripción de cada personaje.
- Paginación de 10 personajes por página, construida con el atributo `meta` de la API (6 páginas, 58 personajes).
- Botones Anterior y Siguiente, y números de página con puntos suspensivos.
- Descripciones largas con opción de Ver más y Ver menos.
- Búsqueda por nombre dentro de la página actual.
- Estados de carga y de error con botón para reintentar.

## Endpoint utilizado

```
https://dragonball-api.com/api/characters?page={n}&limit=10
```

## Estructura

```
server.js          Servidor estático de Node
public/index.html  Estructura de la página
public/styles.css  Estilos
public/app.js      Consumo de la API, paginación y render
```
