// Next.js instrumentation hook - runs on the server at startup
// We use this to silence verbose console output in production

export async function register() {
  try {
    if (process.env.NODE_ENV === 'production') {
      const noop = () => {};
      // eslint-disable-next-line no-console
      console.log = noop;
      // eslint-disable-next-line no-console
      console.debug = noop;
      // eslint-disable-next-line no-console
      console.trace = noop;
      // eslint-disable-next-line no-console
      console.time = noop as any;
      // eslint-disable-next-line no-console
      console.timeEnd = noop as any;
    }
  } catch (_) {
    // ignore
  }
}


