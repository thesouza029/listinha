import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CategoriasScreen } from './src/screens/CategoriasScreen';
import { TarefasScreen } from './src/screens/TarefasScreen';
import { DataProvider, useDados } from './src/store';
import { ThemeProvider, useTema } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <DataProvider>
          <Raiz />
        </DataProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

/**
 * Navegação simples entre as duas telas:
 * sem tópico aberto -> lista de tópicos; com tópico -> tarefas dele.
 */
function Raiz() {
  const { c, tema } = useTema();
  const { carregado } = useDados();
  const [categoriaAberta, setCategoriaAberta] = useState<string | null>(null);

  // Botão "voltar" do Android
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (categoriaAberta) {
        setCategoriaAberta(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [categoriaAberta]);

  // Botão "voltar" do navegador
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const aoVoltar = () => setCategoriaAberta(null);
    window.addEventListener('popstate', aoVoltar);
    return () => window.removeEventListener('popstate', aoVoltar);
  }, []);

  const abrir = (id: string) => {
    if (Platform.OS === 'web') window.history.pushState({ categoria: id }, '');
    setCategoriaAberta(id);
  };

  const voltar = () => {
    if (Platform.OS === 'web' && window.history.state?.categoria) window.history.back();
    else setCategoriaAberta(null);
  };

  return (
    <View style={{ flex: 1, backgroundColor: c.fundo }}>
      <StatusBar style={tema === 'escuro' ? 'light' : 'dark'} />
      {!carregado ? (
        <ActivityIndicator style={{ flex: 1 }} color={c.primaria} />
      ) : categoriaAberta ? (
        <TarefasScreen categoriaId={categoriaAberta} onVoltar={voltar} />
      ) : (
        <CategoriasScreen onAbrir={abrir} />
      )}
    </View>
  );
}
