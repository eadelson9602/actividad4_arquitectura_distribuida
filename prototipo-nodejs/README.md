# Prototipo Node.js: Sistema de cola de tareas distribuida

Simulación de un sistema distribuido con **patrones de diseño**: Proxy, Mediator y Observer (distribuido).

## Requisitos

- Node.js 16 o superior (solo módulos nativos, sin dependencias externas).

## Estructura

| Archivo    | Descripción |
|-----------|-------------|
| `broker.js` | Broker (Mediator), cola asíncrona y modelo de tarea |
| `proxy.js`  | Proxy de acceso al broker |
| `nodos.js`  | Productores y Workers (funciones async que simulan nodos) |
| `main.js`   | Punto de entrada y parámetros de línea de comandos |

## Cómo ejecutar

```bash
cd prototipo-nodejs
node main.js
```

Con opciones (por defecto: 2 productores, 3 workers, 10 tareas/productor, 20 s máximo):

```bash
node main.js --productores 2 --workers 3 --tareas 20 --duracion 15
```

O usando npm:

```bash
npm start
```

## Patrones utilizados

1. **Mediator**: El `Broker` centraliza la comunicación; productores y workers no se conocen entre sí.
2. **Proxy**: `BrokerProxy` oculta el acceso al broker (en un sistema real aquí iría la comunicación por red).
3. **Observer**: Los workers consumen tareas de la cola cuando hay disponibles (modelo pull con cola asíncrona).

## Concurrencia

En Node.js no hay hilos; la concurrencia se simula con **async/await** y **Promises**. Varios productores y workers se ejecutan de forma concurrente en el mismo proceso, mostrando la interacción entre componentes y la cola compartida.

## Salida esperada

En consola se muestran mensajes del proxy y de cada nodo (productor/worker), y al final las estadísticas (tamaño de cola, tareas completadas, etc.) para la evaluación del desempeño.
