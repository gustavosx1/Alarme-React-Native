
import { Image } from 'expo-image';
import { Button, FlatList, StyleSheet, View, TextInput, TouchableOpacity, Alert } from 'react-native';
import { HelloWave } from '@/components/hello-wave';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';
import { useState, useEffect, useCallback } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';

import { criarTabela, listarTarefas, alternarCompleto, deletarTarefa, criarTarefa, deletarTudo } from '../../src/database.js';
import { pedirPermissao } from '../../src/notifications.js';

export default function HomeScreen() {
  const [anotacoes, setAnotacoes] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [filtro, setFiltro] = useState('todos');
  const router = useRouter();

  useEffect(() => {
    pedirPermissao()
  })

  useEffect(() => {
    async function init() {
      await criarTabela();
      await carregar();
    }
    init();
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  )

  async function carregar() {
    const data = await listarTarefas();
    setAnotacoes(data);
  }

  async function apagar(id) {
    Alert.alert('Deletar tarefa', 'Tem certeza?', [
      { text: 'Cancelar', onPress: () => { }, style: 'cancel' },
      {
        text: 'Deletar',
        onPress: async () => {
          await deletarTarefa(id);
          await carregar();
        },
        style: 'destructive',
      },
    ]);
  }

  async function criaTarefa() {
    if (!titulo.trim()) {
      Alert.alert('Erro', 'Digite um título para a tarefa');
      return;
    }
    await criarTarefa(titulo, conteudo);
    setTitulo('');
    setConteudo('');
    setModalVisible(false);
    await carregar();
  }

  async function deletaTodos() {
    Alert.alert('Deletar tudo', 'Isso não pode ser desfeito!', [
      { text: 'Cancelar', onPress: () => { }, style: 'cancel' },
      {
        text: 'Deletar Tudo',
        onPress: async () => {
          await deletarTudo();
          await carregar();
        },
        style: 'destructive',
      },
    ]);
  }

  async function alterna(id, completo) {
    await alternarCompleto(id, completo ? 0 : 1);
    await carregar();
  }

  // Filtrar tarefas
  const tarefasFiltradas = anotacoes.filter((item) => {
    if (filtro === 'completas') return item.completo === 1;
    if (filtro === 'pendentes') return item.completo === 0;
    return true;
  });

  const totalTarefas = anotacoes.length;
  const tarefasCompletas = anotacoes.filter((t) => t.completo === 1).length;

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#6366F1', dark: '#4F46E5' }}
      headerImage={
        <View style={styles.headerImage}>
          <Ionicons name="checkmark-done-circle" size={80} color="white" />
        </View>
      }
    >
      {/* Título e Stats */}
      <ThemedView style={styles.titleContainer}>
        <View>
          <ThemedText type="title" style={styles.title}>Minhas Tarefas</ThemedText>
          <ThemedText style={styles.subtitle}>
            {tarefasCompletas} de {totalTarefas} completas
          </ThemedText>
        </View>
      </ThemedView>

      {/* Barra de Progresso */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: totalTarefas > 0 ? `${(tarefasCompletas / totalTarefas) * 100}%` : '0%' }
            ]}
          />
        </View>
        <ThemedText style={styles.progressText}>
          {totalTarefas > 0 ? Math.round((tarefasCompletas / totalTarefas) * 100) : 0}%
        </ThemedText>
      </View>

      {/* Botões de Ação */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.primaryButton]}
          onPress={() => router.push('/create')}
        >
          <Ionicons name="add-circle" size={20} color="white" />
          <ThemedText style={styles.buttonText}>Nova Tarefa</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.dangerButton]}
          onPress={deletaTodos}
        >
          <Ionicons name="trash" size={20} color="white" />
          <ThemedText style={styles.buttonText}>Limpar Tudo</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Filtros */}
      <View style={styles.filterContainer}>
        {['todas', 'pendentes', 'completas'].map((opcao) => (
          <TouchableOpacity
            key={opcao}
            style={[
              styles.filterButton,
              filtro === opcao && styles.filterButtonActive,
            ]}
            onPress={() => setFiltro(opcao)}
          >
            <ThemedText
              style={[
                styles.filterButtonText,
                filtro === opcao && styles.filterButtonTextActive,
              ]}
            >
              {opcao.charAt(0).toUpperCase() + opcao.slice(1)}
            </ThemedText>
          </TouchableOpacity>
        ))}
      </View>

      {/* Lista de Tarefas */}
      {tarefasFiltradas.length > 0 ? (
        <FlatList
          data={tarefasFiltradas}
          keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View
              style={[
                styles.taskCard,
                item.completo === 1 && styles.taskCardCompleted,
              ]}
            >
              <TouchableOpacity
                style={styles.checkboxContainer}
                onPress={() => alterna(item.id, item.completo)}
              >
                <View
                  style={[
                    styles.checkbox,
                    item.completo === 1 && styles.checkboxChecked,
                  ]}
                >
                  {item.completo === 1 && (
                    <Ionicons name="checkmark" size={16} color="white" />
                  )}
                </View>
              </TouchableOpacity>

              <View style={styles.taskContent}>
                <ThemedText
                  type="subtitle"
                  style={[
                    styles.taskTitle,
                    item.completo === 1 && styles.taskTitleCompleted,
                  ]}
                >
                  {item.titulo}
                </ThemedText>
                {item.conteudo && (
                  <ThemedText
                    style={[
                      styles.taskDescription,
                      item.completo === 1 && styles.taskDescriptionCompleted,
                    ]}
                  >
                    {item.conteudo}
                  </ThemedText>
                )}
              </View>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => apagar(item.id)}
              >
                <Ionicons name="close-circle" size={24} color="#EF4444" />
              </TouchableOpacity>
            </View>
          )}
        />
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="document-outline" size={60} color="#9CA3AF" />
          <ThemedText style={styles.emptyStateText}>
            {filtro === 'todos'
              ? 'Nenhuma tarefa ainda. Crie uma!'
              : `Nenhuma tarefa ${filtro}`}
          </ThemedText>
        </View>
      )}

      {/* Modal para Nova Tarefa - REMOVIDO */}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',

  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },

  // Progresso
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366F1',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '600',
    minWidth: 40,
  },

  // Botões de Ação
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  primaryButton: {
    backgroundColor: '#6366F1',
  },
  dangerButton: {
    backgroundColor: '#EF4444',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },

  // Filtros
  filterContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterButtonActive: {
    backgroundColor: '#6366F1',
    borderColor: '#6366F1',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    textAlign: 'center',
  },
  filterButtonTextActive: {
    color: 'white',
  },

  // Cards de Tarefa
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#6366F1',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  taskCardCompleted: {
    backgroundColor: '#F3F4F6',
    borderLeftColor: '#10B981',
  },
  checkboxContainer: {
    marginRight: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#D1D5DB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#10B981',
    borderColor: '#10B981',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    color: '#616161',
    fontSize: 15,
    fontWeight: '600',
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  taskDescription: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  taskDescriptionCompleted: {
    color: '#D1D5DB',
  },
  deleteButton: {
    padding: 6,
  },

  // Estado Vazio
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    marginTop: 16,
    fontSize: 16,
    color: '#9CA3AF',
    fontWeight: '500',
  },

  // Modal
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  textAreaInput: {
    height: 100,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#F3F4F6',
  },
  modalButtonSave: {
    backgroundColor: '#6366F1',
  },
  modalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
});

