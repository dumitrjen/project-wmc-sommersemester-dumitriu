import 'react-native-gesture-handler';
import AppNavigator from './navigation/AppNavigator';
import { AuthProvider } from './services/AuthContext';

export default function App() {
  console.log('App starting — AuthProvider wrapping AppNavigator');
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
