
import * as SQLite from 'expo-sqlite';

let db;

async function abrirBanco() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('agenda.db');
  }
  return db;
}

export async function criarTabela() {
  const database = await abrirBanco();

  // Cria a tabela se não existir
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS agenda (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      titulo TEXT NOT NULL,
      conteudo TEXT,
      completo INTEGER DEFAULT 0
    );
  `);

}
export async function criarTarefa(titulo, conteudo) {
  const database = await abrirBanco();
  await database.runAsync(
    `INSERT INTO agenda (titulo, conteudo, completo) VALUES (?, ?, 0);`,
    [titulo, conteudo]
  );
}

export async function listarTarefas() {
  const database = await abrirBanco();
  const result = await database.getAllAsync(
    `SELECT * FROM agenda;`
  );
  return result;
}

export async function deletarTarefa(id) {
  const database = await abrirBanco();
  await database.runAsync(
    `DELETE FROM agenda WHERE id = ?;`,
    [id]
  );
}

export async function alternarCompleto(id, novoValor) {
  const database = await abrirBanco();
  await database.runAsync(
    `UPDATE agenda SET completo = ? WHERE id = ?;`,
    [novoValor, id]
  );
}

export async function deletarTudo() {
  const database = await abrirBanco();
  await database.runAsync(
    `DELETE FROM agenda;`
  );
}

