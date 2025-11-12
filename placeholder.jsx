
import { Platform, StyleSheet, TextInput, View, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

import { criarTarefa } from '../../src/database';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function AdicionarTarefa() {
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleCriarTarefa() {
    if (!titulo.trim()) {
      Alert.alert('Erro', 'Digite um título para a tarefa');
      return;
    }

    setLoading(true);
    try {
      await criarTarefa(titulo, conteudo);
      setTitulo('');
      setConteudo('');
      Alert.alert('Sucesso', 'Tarefa criada com sucesso!');
      router.back();
    } catch (error) {
      Alert.alert('Erro', 'Falha ao criar tarefa');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      {/* Header com voltar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={28} color="#6366F1" />
        </TouchableOpacity>
        <ThemedText type="title" style={styles.headerTitle}>
          Nova Tarefa
        </ThemedText>
        <View style={{ width: 28 }} />
      </View>

      {/* Conteúdo */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Campo Título */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.label}>
            Título *
          </ThemedText>
          <TextInput
            style={styles.input}
            placeholder="Digite o título da tarefa..."
            placeholderTextColor="#9CA3AF"
            value={titulo}
            onChangeText={setTitulo}
            editable={!loading}
          />
        </View>

        {/* Campo Descrição */}
        <View style={styles.section}>
          <ThemedText type="subtitle" style={styles.label}>
            Descrição (opcional)
          </ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Digite uma descrição para sua tarefa..."
            placeholderTextColor="#9CA3AF"
            value={conteudo}
            onChangeText={setConteudo}
            multiline
            numberOfLines={5}
            editable={!loading}
            textAlignVertical="top"
          />
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#6366F1" />
          <ThemedText style={styles.infoText}>
            Todas as tarefas criadas serão salvas no seu banco de dados local.
          </ThemedText>
        </View>
      </ScrollView>

      {/* Botões de Ação */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.buttonCancel]}
          onPress={() => router.back()}
          disabled={loading}
        >
          <Ionicons name="close" size={20} color="#6B7280" />
          <ThemedText style={styles.buttonCancelText}>Cancelar</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonSave, loading && styles.buttonDisabled]}
          onPress={handleCriarTarefa}
          disabled={loading}
        >
          <Ionicons name="checkmark" size={20} color="white" />
          <ThemedText style={styles.buttonSaveText}>
            {loading ? 'Salvando...' : 'Criar Tarefa'}
          </ThemedText>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: 'white',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },

  // Conteúdo
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 20,
  },

  section: {
    marginBottom: 24,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#374151',
  },

  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
    color: '#1F2937',
  },

  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },

  // Info Box
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    gap: 12,
  },

  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#4338CA',
    lineHeight: 20,
  },

  // Botões
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    backgroundColor: 'white',
  },

  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },

  buttonCancel: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },

  buttonCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },

  buttonSave: {
    backgroundColor: '#6366F1',
  },

  buttonSaveText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'white',
  },

  buttonDisabled: {
    opacity: 0.6,
  },
});
