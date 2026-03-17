#!/usr/bin/env node
const { Broker } = require('./broker.js');
const { BrokerProxy } = require('./proxy.js');
const { ejecutarSimulacion } = require('./nodos.js');

function parseArgs() {
  const args = process.argv.slice(2);
  const opts = {
    productores: 2,
    workers: 3,
    tareas: 10,
    duracion: 20,
  };
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--productores' && args[i + 1]) {
      opts.productores = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--workers' && args[i + 1]) {
      opts.workers = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--tareas' && args[i + 1]) {
      opts.tareas = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === '--duracion' && args[i + 1]) {
      opts.duracion = parseFloat(args[i + 1], 10);
      i++;
    }
  }
  return opts;
}

async function main() {
  const opts = parseArgs();

  const broker = new Broker(200);
  const proxy = new BrokerProxy(broker, 'Central');

  console.log('============================================================');
  console.log('Sistema de cola de tareas distribuida (Node.js)');
  console.log('Patrones: Mediator (Broker), Proxy, Observer (workers)');
  console.log('============================================================');
  console.log(`Productores: ${opts.productores} | Workers: ${opts.workers} | Tareas/productor: ${opts.tareas}`);
  console.log('============================================================');

  const stats = await ejecutarSimulacion(proxy, {
    numProductores: opts.productores,
    numWorkers: opts.workers,
    tareasPorProductor: opts.tareas,
    duracionSimulacionMs: opts.duracion * 1000,
  });

  console.log('============================================================');
  console.log('Estadísticas finales (evaluación de desempeño)');
  console.log('============================================================');
  for (const [k, v] of Object.entries(stats)) {
    console.log(`  ${k}: ${v}`);
  }
  console.log('============================================================');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
