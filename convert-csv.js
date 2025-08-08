// convert-csv.js (with header cleaning)

import fs from 'fs';
import csv from 'csv-parser';

const results = [];
let idCounter = 1;

fs.createReadStream('pokemon.csv')
  .pipe(
    csv({
      mapHeaders: ({ header }) => header.trim().replace(/^\ufeff/, ''),
    })
  )
  .on('data', (data) => {
    const pokemon = {
      id: idCounter,
      dex: idCounter,
      name: data['Name'],
      types: [data['Type 1'], data['Type 2']].filter(Boolean),
      stats: {
        hp: parseInt(data['HP']),
        attack: parseInt(data['Attack']),
        defense: parseInt(data['Defense']),
        sp_atk: parseInt(data['Sp.Attack']),
        sp_def: parseInt(data['Sp.Defense']),
        speed: parseInt(data['Speed']),
      },
    };
    results.push(pokemon);
    idCounter++;
  })
  .on('end', () => {
    const fileContent = `export const allPokemon = ${JSON.stringify(
      results,
      null,
      2
    )};`;
    fs.writeFileSync('src/pokedex.js', fileContent);
    console.log(
      '✅ pokedex.js file created successfully with sanitized headers!'
    );
  });
