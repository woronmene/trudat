// Suppress script injection errors and hydration warnings
export const suppressInjectScriptErrors = `
  // Suppress script injection errors
  window.addEventListener('error', function(e) {
    if (e.message.includes('Script error') || e.message.includes('Script injection')) {
      e.preventDefault();
      return false;
    }
  });

  // Suppress hydration warnings
  const originalConsoleError = console.error;
  console.error = function(...args) {
    const message = args[0];
    if (typeof message === 'string' && (
      message.includes('Hydration') ||
      message.includes('Text content does not match') ||
      message.includes('Expected server HTML') ||
      message.includes('Warning: Text content did not match')
    )) {
      return;
    }
    originalConsoleError.apply(console, args);
  };

  // Suppress React hydration warnings
  const originalConsoleWarn = console.warn;
  console.warn = function(...args) {
    const message = args[0];
    if (typeof message === 'string' && (
      message.includes('Hydration') ||
      message.includes('Warning: Expected server HTML') ||
      message.includes('Warning: Text content did not match')
    )) {
      return;
    }
    originalConsoleWarn.apply(console, args);
  };
`;
