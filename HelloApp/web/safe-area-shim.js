// Web-only stand-in for react-native-safe-area-context (native codegen can't load in the browser).
import {createElement} from 'react';
import {View} from 'react-native';

export const SafeAreaProvider = ({children}) => children;
export const SafeAreaView = props => createElement(View, props);
export const useSafeAreaInsets = () => ({top: 0, bottom: 0, left: 0, right: 0});
