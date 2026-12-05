import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

const claro = {
  fundo: '#F5F3EF',
  fundoChat: '#EEE9E1',
  card: '#FFFFFF',
  texto: '#14201B',
  textoSuave: '#6B7A73',
  borda: '#E3DED6',
  primaria: '#10B981',
  primariaTexto: '#FFFFFF',
  bolha: '#DCFCE7',
  urgente: '#EF4444',
  urgenteFundo: '#FFE4E6',
  check: '#3B82F6',
  overlay: 'rgba(0,0,0,0.45)',
  sombra: '0 2px 10px rgba(20,32,27,0.08)',
};

const escuro: typeof claro = {
  fundo: '#0E1514',
  fundoChat: '#0B1211',
  card: '#1A2523',
  texto: '#E8EFEC',
  textoSuave: '#8A9A94',
  borda: '#26332F',
  primaria: '#10B981',
  primariaTexto: '#FFFFFF',
  bolha: '#0F4D3A',
  urgente: '#F87171',
  urgenteFundo: '#4A1D24',
  check: '#60A5FA',
  overlay: 'rgba(0,0,0,0.6)',
  sombra: '0 2px 10px rgba(0,0,0,0.35)',
};

export type Cores = typeof claro;
type NomeTema = 'claro' | 'escuro';

type ThemeCtx = { tema: NomeTema; c: Cores; alternarTema: () => void };

const ThemeContext = createContext<ThemeCtx | null>(null);
const CHAVE = '@listinha/tema';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const sistema = useColorScheme();
  const [tema, setTema] = useState<NomeTema>(sistema === 'dark' ? 'escuro' : 'claro');

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((t) => {
        if (t === 'claro' || t === 'escuro') setTema(t);
      })
      .catch(() => {});
  }, []);

  const alternarTema = () => {
    setTema((atual) => {
      const novo = atual === 'claro' ? 'escuro' : 'claro';
      AsyncStorage.setItem(CHAVE, novo).catch(() => {});
      return novo;
    });
  };

  return (
    <ThemeContext.Provider value={{ tema, c: tema === 'claro' ? claro : escuro, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTema() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTema precisa estar dentro de ThemeProvider');
  return ctx;
}
