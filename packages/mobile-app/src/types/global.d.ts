// Global type declarations to resolve React Native and React type conflicts

import React from 'react';
import { ViewProps, TextProps, TextInputProps, TouchableOpacityProps } from 'react-native';

// Extend React Native component types to be compatible with React 19
declare global {
  namespace JSX {
    interface IntrinsicElements {
      // React Native components
      view: ViewProps & { ref?: React.Ref<any> };
      text: TextProps & { ref?: React.Ref<any> };
      textinput: TextInputProps & { ref?: React.Ref<any> };
      touchableopacity: TouchableOpacityProps & { ref?: React.Ref<any> };
    }
  }
}

// Override React Native component types to resolve conflicts
declare module 'react-native' {
  export interface ViewProps {
    ref?: React.Ref<any>;
  }
  
  export interface TextProps {
    ref?: React.Ref<any>;
  }
  
  export interface TextInputProps {
    ref?: React.Ref<any>;
  }
  
  export interface TouchableOpacityProps {
    ref?: React.Ref<any>;
  }
  
  export interface FlatListProps<ItemT = any> {
    ref?: React.Ref<any>;
  }
  
  export interface RefreshControlProps {
    ref?: React.Ref<any>;
  }
  
  export interface ActivityIndicatorProps {
    ref?: React.Ref<any>;
  }
  
  export interface ScrollViewProps {
    ref?: React.Ref<any>;
  }
  
  export interface ModalProps {
    ref?: React.Ref<any>;
  }
  
  export interface AnimatedProps<T> {
    ref?: React.Ref<any>;
  }
}

// Ensure React types are compatible
declare module 'react' {
  interface ReactElement<P = any, T extends string | React.JSXElementConstructor<any> = string | React.JSXElementConstructor<any>> {
    type: T;
    props: P;
    key: React.Key | null;
  }
} 