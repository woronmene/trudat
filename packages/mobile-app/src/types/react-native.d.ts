// Custom type declarations to resolve React Native component conflicts with React 19
import 'react-native';

declare module 'react-native' {
  interface ViewProps {
    ref?: any;
  }
  
  interface TextProps {
    ref?: any;
  }
  
  interface TextInputProps {
    ref?: any;
  }
  
  interface TouchableOpacityProps {
    ref?: any;
  }
  
  interface FlatListProps<ItemT> {
    ref?: any;
  }
  
  interface RefreshControlProps {
    ref?: any;
  }
  
  interface ActivityIndicatorProps {
    ref?: any;
  }
}

// Extend React types to be compatible with React Native
declare module 'react' {
  interface ReactElement<P = any, T extends string | JSXElementConstructor<any> = string | JSXElementConstructor<any>> {
    type: T;
    props: P;
    key: Key | null;
  }
} 