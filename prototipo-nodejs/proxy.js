/**
 * Proxy: oculta el acceso al Broker. En un sistema real aquí iría
 * la serialización y la comunicación por red (sockets, HTTP, etc.).
 * Patrón: Proxy.
 */

const { Broker } = require('./broker.js');

class BrokerProxy {
  constructor(broker, nombreNodo = '') {
    this._broker = broker;
    this._nombre = nombreNodo;
  }

  _log(msg) {
    console.log(`[Proxy ${this._nombre}] ${msg}`);
  }

  enviarTarea(datos) {
    const tareaId = this._broker.encolar(datos);
    this._log(`Tarea enviada -> id=${tareaId}`);
    return tareaId;
  }

  async solicitarTarea(timeoutMs = 1000) {
    const tarea = await this._broker.desencolar(timeoutMs);
    if (tarea) {
      this._log(`Tarea asignada -> id=${tarea.id}`);
    }
    return tarea;
  }

  notificarCompletada(tareaId, resultado = null) {
    this._broker.marcarCompletada(tareaId, resultado);
    this._log(`Tarea completada -> id=${tareaId}`);
  }

  obtenerEstadisticas() {
    return this._broker.estadisticas();
  }
}

module.exports = { BrokerProxy };
