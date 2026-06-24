const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'modelos');

const CATALOGO = [
  { id: 'enxoval', nome: 'Locação de Enxoval Hospitalar', arquivo: 'enxoval.txt' },
  { id: 'equipamentos-medicos', nome: 'Locação de Equipamentos Médicos e Laboratoriais', arquivo: 'equipamentos-medicos.txt' },
  { id: 'equipamentos-informatica', nome: 'Locação de Equipamentos de Informática', arquivo: 'equipamentos-informatica.txt' },
  { id: 'maquinas', nome: 'Locação de Máquinas', arquivo: 'maquinas.txt' },
  { id: 'software', nome: 'Licença de Software', arquivo: 'software.txt' },
];

function listarModelos() {
  return CATALOGO.map(({ id, nome }) => ({ id, nome }));
}

function carregarModelo(id) {
  const entrada = CATALOGO.find((m) => m.id === id);
  if (!entrada) throw new Error(`Modelo não encontrado: ${id}`);
  return fs.readFileSync(path.join(DIR, entrada.arquivo), 'utf8');
}

module.exports = { listarModelos, carregarModelo };
