# Además de la carga repartida, la viga puede llevar una carga puntual en cualquier punto

## Por qué

Es lo siguiente que aparece en un caso real: un pilar o una máquina que apoya en un punto. También hace crecer la app, que es como se ve si el orden aguanta: toca el cálculo, la pantalla y los tests de la primera versión.

## Criterios de éxito

- [ ] Hay dos datos nuevos: la carga puntual P (kN) y su distancia a al apoyo izquierdo (m).
- [ ] La carga repartida y la puntual se pueden usar juntas o por separado: cualquiera de las dos puede ser 0 o quedar vacía. Con las dos a 0 lo explica y no da resultado.
- [ ] Si P es mayor que 0, la distancia tiene que estar entre los apoyos: más de 0 y menos que la luz. Si no, lo explica junto a su casilla.
- [ ] Muestra las dos reacciones, izquierda y derecha, porque ya no son siempre iguales.
- [ ] Dice en qué punto están el momento máximo y la flecha máxima, que no siempre es el centro ni donde está la carga.
- [ ] Con L = 5 m, q = 10 kN/m, P = 20 kN, a = 2 m, E = 210 GPa e I = 3892 cm⁴ da 37 y 33 kN de reacción, 37 kN de cortante, 54 kN·m de momento a 2,00 m y 16,0 mm de flecha a 2,44 m. Cumple L/300.
- [ ] Con a = 1 m, el momento máximo es 42,05 kN·m a 2,10 m: no está debajo de la carga.
- [ ] Sin carga puntual da exactamente lo mismo que la primera versión.
- [ ] Una carga y su simétrica dan la misma flecha y las reacciones cambiadas de lado.

## Fuera de alcance

- Varias cargas puntuales, momentos aplicados, voladizos y varios tramos.
- Dibujar la viga y sus diagramas. Sería la siguiente mejora.

## Decisiones

- Los números de los ejemplos se han calculado de dos formas independientes, con las fórmulas y sumando la curvatura a lo largo de la viga, y coinciden.
- Pendiente de que Gala apruebe esta spec.
