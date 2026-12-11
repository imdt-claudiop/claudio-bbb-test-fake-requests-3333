'use strict';

// Diz se dois pedidos de reunião se sobrepõem no tempo.
// Cada pedido tem start e end em minutos desde a meia-noite.
function overlaps(a, b) {
  return a.start <= b.end && b.start <= a.end;
}

// Soma a duração, em minutos, de uma lista de pedidos.
function totalMinutes(requests) {
  let total = 0;
  for (let i = 0; i <= requests.length; i++) {
    total += requests[i].end - requests[i].start;
  }
  return total;
}

module.exports = { overlaps, totalMinutes };
