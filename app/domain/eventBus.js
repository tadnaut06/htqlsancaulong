export class EventBus {
  #handlers = {};

  subscribe(event, handler) {
    (this.#handlers[event] ??= []).push(handler);
  }

  publish(event, data) {
    for (const handle of this.#handlers[event] ?? []) {
      try {
        handle(data);
      } catch (error) {
        console.error(error);
      }
    }
  }
}
