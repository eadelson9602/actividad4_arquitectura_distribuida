const crypto = require('crypto');

class Tarea {
  constructor(id, datos) {
    this.id = id;
    this.datos = datos;
    this.estado = 'pendiente'; // pendiente | procesando | completada
  }
}

/**
 * Cola asíncrona: get() devuelve una Promise que se resuelve cuando hay un item.
 * Con timeout opcional.
 */
class AsyncQueue {
  constructor(maxSize = 100) {
    this._items = [];
    this._maxSize = maxSize;
    this._waiters = []; // { resolve }
  }

  put(item) {
    if (this._items.length >= this._maxSize) {
      throw new Error('Cola llena');
    }
    this._items.push(item);
    if (this._waiters.length > 0) {
      const w = this._waiters.shift();
      w.resolve(this._items.shift());
    }
  }

  async get(timeoutMs = 1000) {
    if (this._items.length > 0) {
      return this._items.shift();
    }
    return new Promise((resolve) => {
      let resuelto = false;
      const resolver = (value) => {
        if (resuelto) return;
        resuelto = true;
        if (timer) clearTimeout(timer);
        resolve(value);
      };
      const waiter = { resolve: resolver };
      const timer = timeoutMs > 0
        ? setTimeout(() => {
            const idx = this._waiters.indexOf(waiter);
            if (idx !== -1) {
              this._waiters.splice(idx, 1);
              resolver(null);
            }
          }, timeoutMs)
        : null;
      this._waiters.push(waiter);
    });
  }

  get size() {
    return this._items.length;
  }
}

class Broker {
  constructor(maxTamanoCola = 100) {
    this._cola = new AsyncQueue(maxTamanoCola);
    this._tareasRegistro = new Map();
    this._completadas = [];
  }

  encolar(datos) {
    const tareaId = crypto.randomUUID().slice(0, 8);
    const tarea = new Tarea(tareaId, datos);
    this._tareasRegistro.set(tareaId, tarea);
    this._cola.put(tarea);
    return tareaId;
  }

  async desencolar(timeoutMs = 1000) {
    const tarea = await this._cola.get(timeoutMs);
    if (tarea) {
      tarea.estado = 'procesando';
    }
    return tarea;
  }

  marcarCompletada(tareaId, resultado = null) {
    const tarea = this._tareasRegistro.get(tareaId);
    if (tarea) {
      tarea.estado = 'completada';
    }
    this._completadas.push(tareaId);
  }

  estadisticas() {
    let pendientes = 0;
    let procesando = 0;
    for (const t of this._tareasRegistro.values()) {
      if (t.estado === 'pendiente') pendientes++;
      else if (t.estado === 'procesando') procesando++;
    }
    return {
      tamano_cola: this._cola.size,
      total_registradas: this._tareasRegistro.size,
      completadas: this._completadas.length,
      pendientes,
      procesando,
    };
  }
}

module.exports = { Broker, Tarea };
