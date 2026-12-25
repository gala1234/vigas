# Con la luz, la carga y el perfil de una viga biapoyada, la app dice cuánto trabaja y cuánto se deforma

## Por qué

Es el caso más sencillo del cálculo de estructuras y tiene fórmulas exactas, así que se puede demostrar que el resultado es correcto. Es para aprender y para estrenar el kit de Next.js. No es para usarla en una obra.

## Criterios de éxito

- [ ] Se escriben cuatro datos: luz L (m), carga repartida q (kN/m), módulo elástico E (GPa) e inercia I (cm⁴). Al lado de cada uno está su unidad.
- [ ] Da cuatro resultados: reacción en cada apoyo `qL/2` (kN), cortante máximo `qL/2` (kN), momento máximo `qL²/8` (kN·m) y flecha máxima `5qL⁴/(384EI)` (mm).
- [ ] Compara la flecha con un límite que elige la persona: L/300, L/400 o L/500. Dice si cumple y por cuánto.
- [ ] Con L = 5 m, q = 10 kN/m, E = 210 GPa e I = 1943 cm⁴ da 25 kN, 25 kN, 31,25 kN·m y 19,9 mm. Con L/300 (16,7 mm) no cumple.
- [ ] Con los mismos datos e I = 3892 cm⁴ da 10,0 mm de flecha y cumple L/300.
- [ ] Un dato vacío, cero, negativo o que no es un número se explica junto a su casilla, y no se muestra ningún resultado.
- [ ] Se puede escribir el decimal con coma o con punto.
- [ ] Se usa bien en el móvil y con teclado.
- [ ] Se ve siempre el aviso: «Para aprender. No sustituye el cálculo de un técnico competente».

## Fuera de alcance

- Resistencia del perfil, pandeo, peso propio, coeficientes de seguridad y combinaciones de cargas. La app no dice que una viga «aguanta».
- Cargas puntuales, voladizos, varios tramos, catálogo de perfiles, dibujos, guardar datos y usuarios.

## Decisiones

- La carga es la que escribe la persona, tal cual: la app no la mayora. Pendiente de que Gala lo apruebe.
