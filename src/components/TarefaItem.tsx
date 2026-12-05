import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTema } from '../theme';
import { Tarefa } from '../types';

type Props = {
  tarefa: Tarefa;
  onDuploToque: () => void;
  onAlternarFeita: () => void;
  onSegurar: () => void;
};

const hora = (ms: number) =>
  new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export function TarefaItem({ tarefa, onDuploToque, onAlternarFeita, onSegurar }: Props) {
  const { c } = useTema();
  const ultimoToque = useRef(0);
  const escala = useRef(new Animated.Value(1)).current;
  const primeiraVez = useRef(true);

  // Animação de "pulinho" quando marca/desmarca como urgente
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      return;
    }
    const nativo = Platform.OS !== 'web';
    Animated.sequence([
      Animated.spring(escala, { toValue: 1.06, useNativeDriver: nativo, speed: 40 }),
      Animated.spring(escala, { toValue: 1, useNativeDriver: nativo, speed: 20 }),
    ]).start();
  }, [tarefa.importante]);

  // Detecta o toque duplo (dois toques em menos de 300ms)
  const aoTocar = () => {
    const agora = Date.now();
    if (agora - ultimoToque.current < 300) {
      ultimoToque.current = 0;
      onDuploToque();
    } else {
      ultimoToque.current = agora;
    }
  };

  const urgente = tarefa.importante;

  return (
    <Animated.View style={[styles.linha, { transform: [{ scale: escala }] }]}>
      <Pressable
        onPress={aoTocar}
        onLongPress={onSegurar}
        delayLongPress={400}
        // No computador, o clique direito também abre o menu
        {...(Platform.OS === 'web'
          ? { onContextMenu: (e: any) => { e.preventDefault(); onSegurar(); } }
          : {})}
        style={[
          styles.bolha,
          {
            backgroundColor: urgente ? c.urgenteFundo : c.bolha,
            borderColor: urgente ? c.urgente : 'transparent',
            boxShadow: c.sombra,
            opacity: tarefa.feita ? 0.6 : 1,
          },
        ]}
      >
        {urgente && (
          <Text style={[styles.selo, { color: c.urgente }]} selectable={false}>
            🔥 URGENTE
          </Text>
        )}
        <View style={styles.conteudo}>
          <Pressable onPress={onAlternarFeita} hitSlop={10} accessibilityLabel="Marcar como feita">
            <Ionicons
              name={tarefa.feita ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={tarefa.feita ? c.primaria : c.textoSuave}
            />
          </Pressable>
          <Text
            selectable={false}
            style={[
              styles.texto,
              { color: c.texto, textDecorationLine: tarefa.feita ? 'line-through' : 'none' },
            ]}
          >
            {tarefa.texto}
          </Text>
        </View>
        <View style={styles.rodape}>
          <Text style={[styles.hora, { color: c.textoSuave }]} selectable={false}>
            {hora(tarefa.criadaEm)}
          </Text>
          <Ionicons
            name={tarefa.feita ? 'checkmark-done' : 'checkmark'}
            size={16}
            color={tarefa.feita ? c.check : c.textoSuave}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  linha: { alignItems: 'flex-end', marginVertical: 4 },
  bolha: {
    maxWidth: '85%',
    minWidth: 140,
    borderRadius: 20,
    borderBottomRightRadius: 6,
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 6,
    userSelect: 'none',
  },
  selo: { fontSize: 11, fontWeight: '800', letterSpacing: 0.6, marginBottom: 4 },
  conteudo: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  texto: { fontSize: 16, lineHeight: 22, flexShrink: 1, paddingTop: 1 },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginTop: 2 },
  hora: { fontSize: 11 },
});
