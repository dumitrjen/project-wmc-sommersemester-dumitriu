import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import AppNavigator from './navigation/AppNavigator';
import { AuthProvider } from './services/AuthContext'; // Import new AuthProvider
import { ThemeProvider } from './services/ThemeContext';
import { LanguageProvider } from './services/LanguageContext';

function App() {
  console.log('App.js: App component rendered');
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

registerRootComponent(App);
