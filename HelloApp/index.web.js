import {AppRegistry} from 'react-native';
import App from './App';

AppRegistry.registerComponent('HelloApp', () => App);
AppRegistry.runApplication('HelloApp', {
  rootTag: document.getElementById('root'),
});
