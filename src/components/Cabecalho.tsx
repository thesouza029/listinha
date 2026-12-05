import Ionicons from '@expo/vector-icons/Ionicons';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTema } from '../theme';

type Props = {
  titulo: string;
  subtitulo?: string;
  esquerda?: ReactNode;
};

export function BotaoRedondo({ icone, onPress, rotulo }: { icone: any; onPress: () => void; rotulo: string }) {
  const { c } = useTema();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={rotulo}
      hitSlop={8}
      style={({ pressed }) => [
        styles.botao,
        { backgroundColor: c.card, boxShadow: c.sombra, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Ionicons name={icone} size={20} color={c.texto} />
    </Pressable>
  );
}

export function Cabecalho({ titulo, subtitulo, esquerda }: Props) {
  const { c, tema, alternarTema } = useTema();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 12 }]}>
      {esquerda}
      <View style={{ flex: 1 }}>
        <Text style={[styles.titulo, { color: c.texto }]} numberOfLines={1}>
          {titulo}
        </Text>
        {!!subtitulo && (
          <Text style={[styles.subtitulo, { color: c.textoSuave }]} numberOfLines={1}>
            {subtitulo}
          </Text>
        )}
      </View>
      <BotaoRedondo
        icone={tema === 'claro' ? 'moon' : 'sunny'}
        onPress={alternarTema}
        rotulo="Alternar tema claro/escuro"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  titulo: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  subtitulo: { fontSize: 13, marginTop: 2 },
  botao: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
