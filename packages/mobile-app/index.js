import { registerRootComponent } from 'expo';
import App from './src/App';

if (!__DEV__) {
  const noop = () => {};
  // eslint-disable-next-line no-console
  console.log = noop;
  // eslint-disable-next-line no-console
  console.debug = noop;
  // eslint-disable-next-line no-console
  console.trace = noop;
  // eslint-disable-next-line no-console
  console.time = noop;
  // eslint-disable-next-line no-console
  console.timeEnd = noop;
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);
