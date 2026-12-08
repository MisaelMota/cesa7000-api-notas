const http = require('http');
const server = require('../src/server');

let base;

beforeAll((done) => {
  server.listen(0, () => {
    base = `http://localhost:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  server.close(done);
});

// Hace una petición a la API y devuelve el código de estado y el cuerpo en JSON
function pedir(ruta, method = 'GET') {
  return new Promise((resolve, reject) => {
    const req = http.request(`${base}${ruta}`, { method }, (res) => {
      let cuerpo = '';
      res.on('data', (trozo) => (cuerpo += trozo));
      res.on('end', () => resolve({ estado: res.statusCode, datos: JSON.parse(cuerpo) }));
    });
    req.on('error', reject);
    req.end();
  });
}

describe('API de notas', () => {
  test('GET / responde con el mensaje de bienvenida', async () => {
    const { estado, datos } = await pedir('/');
    expect(estado).toBe(200);
    expect(datos).toEqual({ mensaje: 'API de notas CESA7000' });
  });

  test('GET /media calcula la media y si está aprobado', async () => {
    const { estado, datos } = await pedir('/media?notas=4,6.5,8');
    expect(estado).toBe(200);
    expect(datos).toEqual({ media: 6.17, aprobado: true });
  });

  test('GET /media con media suspensa', async () => {
    const { datos } = await pedir('/media?notas=3,4');
    expect(datos).toEqual({ media: 3.5, aprobado: false });
  });

  test('GET /calificacion devuelve la calificación', async () => {
    const { estado, datos } = await pedir('/calificacion?nota=9');
    expect(estado).toBe(200);
    expect(datos).toEqual({ nota: 9, calificacion: 'Sobresaliente' });
  });

  test.each([
    ['/media', 'Hace falta al menos una nota'],
    ['/media?notas=5,abc', 'La nota debe ser un número entre 0 y 10'],
    ['/media?notas=5,12', 'La nota debe ser un número entre 0 y 10'],
    ['/calificacion', 'La nota debe ser un número entre 0 y 10'],
    ['/calificacion?nota=-3', 'La nota debe ser un número entre 0 y 10'],
    ['/calificacion?nota=7,5', 'La nota debe ser un número entre 0 y 10'],
  ])('GET %s responde 400', async (ruta, mensaje) => {
    const { estado, datos } = await pedir(ruta);
    expect(estado).toBe(400);
    expect(datos).toEqual({ error: mensaje });
  });

  test('una ruta inexistente responde 404', async () => {
    const { estado, datos } = await pedir('/no-existe');
    expect(estado).toBe(404);
    expect(datos).toEqual({ error: 'Ruta no encontrada' });
  });

  test('un método distinto de GET responde 405', async () => {
    const { estado, datos } = await pedir('/media', 'POST');
    expect(estado).toBe(405);
    expect(datos).toEqual({ error: 'Método no permitido' });
  });
});
