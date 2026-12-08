const { media, aprobado, calificacion } = require('../src/notas');

describe('media', () => {
  test('calcula la media de varias notas', () => {
    expect(media([5, 7, 9])).toBe(7);
  });

  test('redondea a dos decimales', () => {
    expect(media([6, 7, 7])).toBe(6.67);
  });

  test('con una sola nota devuelve esa nota', () => {
    expect(media([8])).toBe(8);
  });

  test.each([[[]], [null], ['5,7']])('rechaza una lista vacía o no válida: %p', (entrada) => {
    expect(() => media(entrada)).toThrow('Hace falta al menos una nota');
  });

  test('rechaza una lista con una nota fuera de rango', () => {
    expect(() => media([5, 11])).toThrow('La nota debe ser un número entre 0 y 10');
  });
});

describe('aprobado', () => {
  test('un 4,9 no es un aprobado', () => {
    expect(aprobado(4.9)).toBe(false);
  });

  test('un 5 es un aprobado (límite exacto)', () => {
    expect(aprobado(5)).toBe(true);
  });
});

describe('calificacion', () => {
  test('un 7,5 es un notable', () => {
    expect(calificacion(7.5)).toBe('Notable');
  });

  test.each([
    [0, 'Suspenso'],
    [4.99, 'Suspenso'],
    [5, 'Aprobado'],
    [5.99, 'Aprobado'],
    [6, 'Bien'],
    [6.99, 'Bien'],
    [7, 'Notable'],
    [8.99, 'Notable'],
    [9, 'Sobresaliente'],
    [10, 'Sobresaliente'],
  ])('un %p es %s', (nota, esperado) => {
    expect(calificacion(nota)).toBe(esperado);
  });

  test.each([-1, 10.01, NaN, '7', undefined])('rechaza el valor no válido %p', (nota) => {
    expect(() => calificacion(nota)).toThrow('La nota debe ser un número entre 0 y 10');
  });
});
