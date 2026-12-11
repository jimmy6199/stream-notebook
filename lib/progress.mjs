const steps = [
  'Collecting notes from mock sources',
  'Comparing duplicate results',
  'Preparing the summary',
];

export function progressResponse(request, interval = 750) {
  const encoder = new TextEncoder();
  const signal = request.signal;
  let timer, cleanup;
  const stream = new ReadableStream({
    start(controller) {
      let index = 0;
      let closed = false;
      const send = (type, payload) => controller.enqueue(
        encoder.encode('event: ' + type + '\ndata: ' + JSON.stringify(payload) + '\n\n')
      );
      cleanup = (closeStream) => {
        if (closed) return;
        closed = true;
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        if (closeStream) controller.close();
      };
      const abort = () => cleanup(true);
      function tick() {
        if (closed) return;
        if (index === steps.length) {
          send('complete', { count: index });
          cleanup(true);
          return;
        }
        const message = steps[index++];
        send('progress', { step: index, total: steps.length, message });
        timer = setTimeout(tick, interval);
      }
      if (signal.aborted) return abort();
      signal.addEventListener('abort', abort, { once: true });
      tick();
    },
    cancel() { cleanup?.(false); },
  });
  return new Response(stream, { headers: {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    'X-Accel-Buffering': 'no',
  }});
}
