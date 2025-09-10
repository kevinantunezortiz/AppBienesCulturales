// Carga el archivo JSON usando require()
const culturalPieces = require('./datos_museo1.json');

// La URL de tu API
// AHORA ES UNA URL COMPLETA
const apiUrl = 'http://localhost:3000/api/piezas';

// La función que procesará cada pieza cultural y la enviará a la API
async function registerPiece(piece) {
  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(piece),
    });

    if (!response.ok) {
      throw new Error(`Error al registrar la pieza: ${piece.numero_de_control} - ${response.status} ${response.statusText}`);
    }

    const result = await response.json();
    console.log(`Pieza ${piece.numero_de_control} registrada con éxito`, result);
    return result;
  } catch (error) {
    console.error(`Fallo al importar la pieza ${piece.numero_de_control}:`, error.message);
    throw error;
  }
}

// Recorre el array de piezas culturales y llama a la función de registro para cada una
async function importData() {
  console.log('Iniciando la importación de piezas culturales...');
  for (const piece of culturalPieces) {
    await registerPiece(piece);
  }
  console.log('Importación finalizada.');
}

// Ejecuta la función de importación
importData();