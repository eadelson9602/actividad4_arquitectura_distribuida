const { BrokerProxy } = require('./proxy.js');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

async function productor(proxy, numTareas, idProductor) {
  for (let i = 0; i < numTareas; i++) {
    const datos = {
      origen: idProductor,
      numero: i + 1,
      payload: `dato-${i}`,
    };
    proxy.enviarTarea(datos);
    await sleep(randomBetween(50, 200));
  }
  console.log(`[Productor ${idProductor}] Enviadas ${numTareas} tareas.`);
}

async function worker(proxy, idWorker, duracionMin = 100, duracionMax = 500) {
  let procesadas = 0;
  const timeoutMs = 2000;

  while (true) {
    const tarea = await proxy.solicitarTarea(timeoutMs);
    if (!tarea) {
      break;
    }
    const tiempoMs = randomBetween(duracionMin, duracionMax);
    await sleep(tiempoMs);
    const resultado = { worker: idWorker, procesado: tarea.datos };
    proxy.notificarCompletada(tarea.id, resultado);
    procesadas++;
    const tiempoSec = (tiempoMs / 1000).toFixed(2);
    console.log(`[Worker ${idWorker}] Procesada tarea ${tarea.id} en ${tiempoSec}s (total: ${procesadas})`);
  }
  console.log(`[Worker ${idWorker}] Finalizado. Procesó ${procesadas} tareas.`);
}

/**
 * Ejecuta la simulación: lanza productores y workers en paralelo.
 * Devuelve estadísticas finales.
 */
async function ejecutarSimulacion(proxy, options = {}) {
  const {
    numProductores = 2,
    numWorkers = 3,
    tareasPorProductor = 10,
    duracionSimulacionMs = 20000,
  } = options;

  const tareasTotales = numProductores * tareasPorProductor;
  const promesas = [];

  for (let i = 0; i < numProductores; i++) {
    promesas.push(productor(proxy, tareasPorProductor, i + 1));
  }

  for (let i = 0; i < numWorkers; i++) {
    promesas.push(worker(proxy, i + 1));
  }

  await Promise.all(promesas.slice(0, numProductores));

  const inicio = Date.now();
  while (Date.now() - inicio < duracionSimulacionMs) {
    const stats = proxy.obtenerEstadisticas();
    if (stats.completadas >= tareasTotales && stats.tamano_cola === 0) {
      break;
    }
    await sleep(500);
  }

  await sleep(500);
  return proxy.obtenerEstadisticas();
}

module.exports = { productor, worker, ejecutarSimulacion };
