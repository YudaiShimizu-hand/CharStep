import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useTaskStore } from '@/src/stores';
import { TaskGenre, RepeatType } from '@/src/types';

const GENRES: { value: TaskGenre; label: string; points: number; icon: string }[] = [
  { value: 'dream', label: '夢', points: 10, icon: 'star' },
  { value: 'goal', label: '目標', points: 5, icon: 'flag' },
  { value: 'daily', label: '日課', points: 1, icon: 'refresh' },
];

const REPEAT_TYPES: { value: RepeatType; label: string }[] = [
  { value: 'none', label: '繰り返しなし' },
  { value: 'daily', label: '毎日' },
  { value: 'weekly', label: '毎週' },
];

const WEEKDAYS = [
  { value: 0, label: '日' },
  { value: 1, label: '月' },
  { value: 2, label: '火' },
  { value: 3, label: '水' },
  { value: 4, label: '木' },
  { value: 5, label: '金' },
  { value: 6, label: '土' },
];

export default function TaskCreateScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { createTask, isLoading } = useTaskStore();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState<TaskGenre>('daily');
  const [repeatType, setRepeatType] = useState<RepeatType>('none');
  const [repeatDays, setRepeatDays] = useState<number[]>([]);
  const [isEvolutionTask, setIsEvolutionTask] = useState(false);

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('エラー', 'タイトルを入力してください');
      return;
    }

    if (repeatType === 'weekly' && repeatDays.length === 0) {
      Alert.alert('エラー', '繰り返す曜日を選択してください');
      return;
    }

    const task = await createTask({
      title: title.trim(),
      description: description.trim() || undefined,
      genre,
      repeat_type: repeatType,
      repeat_days: repeatType === 'weekly' ? repeatDays : undefined,
      is_evolution_task: isEvolutionTask,
    });

    if (task) {
      router.back();
    }
  };

  const toggleRepeatDay = (day: number) => {
    setRepeatDays(prev =>
      prev.includes(day)
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>タイトル</Text>
          <TextInput
            style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
            placeholder="タスクのタイトル"
            placeholderTextColor={colors.tabIconDefault}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>説明（任意）</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              { backgroundColor: colors.card, color: colors.text },
            ]}
            placeholder="タスクの説明"
            placeholderTextColor={colors.tabIconDefault}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>ジャンル</Text>
          <View style={styles.genreGrid}>
            {GENRES.map(g => (
              <TouchableOpacity
                key={g.value}
                style={[
                  styles.genreCard,
                  {
                    backgroundColor: genre === g.value ? colors.tint : colors.card,
                    borderColor: genre === g.value ? colors.tint : colors.border,
                  },
                ]}
                onPress={() => setGenre(g.value)}
              >
                <FontAwesome
                  name={g.icon as any}
                  size={24}
                  color={genre === g.value ? '#FFFFFF' : colors.text}
                />
                <Text
                  style={[
                    styles.genreLabel,
                    { color: genre === g.value ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {g.label}
                </Text>
                <Text
                  style={[
                    styles.genrePoints,
                    { color: genre === g.value ? '#FFFFFF' : colors.tabIconDefault },
                  ]}
                >
                  {g.points}pt
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.label, { color: colors.text }]}>繰り返し</Text>
          <View style={styles.repeatButtons}>
            {REPEAT_TYPES.map(r => (
              <TouchableOpacity
                key={r.value}
                style={[
                  styles.repeatButton,
                  {
                    backgroundColor: repeatType === r.value ? colors.tint : colors.card,
                  },
                ]}
                onPress={() => setRepeatType(r.value)}
              >
                <Text
                  style={[
                    styles.repeatButtonText,
                    { color: repeatType === r.value ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {repeatType === 'weekly' && (
          <View style={styles.section}>
            <Text style={[styles.label, { color: colors.text }]}>曜日を選択</Text>
            <View style={styles.weekdayButtons}>
              {WEEKDAYS.map(day => (
                <TouchableOpacity
                  key={day.value}
                  style={[
                    styles.weekdayButton,
                    {
                      backgroundColor: repeatDays.includes(day.value)
                        ? colors.tint
                        : colors.card,
                    },
                  ]}
                  onPress={() => toggleRepeatDay(day.value)}
                >
                  <Text
                    style={[
                      styles.weekdayButtonText,
                      {
                        color: repeatDays.includes(day.value)
                          ? '#FFFFFF'
                          : colors.text,
                      },
                    ]}
                  >
                    {day.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.section}>
          <TouchableOpacity
            style={[
              styles.evolutionToggle,
              {
                backgroundColor: isEvolutionTask ? colors.secondary : colors.card,
                borderColor: isEvolutionTask ? colors.secondary : colors.border,
              },
            ]}
            onPress={() => setIsEvolutionTask(!isEvolutionTask)}
          >
            <FontAwesome
              name="bolt"
              size={20}
              color={isEvolutionTask ? '#FFFFFF' : colors.tabIconDefault}
            />
            <View style={styles.evolutionTextContainer}>
              <Text
                style={[
                  styles.evolutionLabel,
                  { color: isEvolutionTask ? '#FFFFFF' : colors.text },
                ]}
              >
                進化タスク
              </Text>
              <Text
                style={[
                  styles.evolutionHint,
                  { color: isEvolutionTask ? '#FFFFFFCC' : colors.tabIconDefault },
                ]}
              >
                達成するとキャラクターが進化（ポイント付与なし）
              </Text>
            </View>
            <FontAwesome
              name={isEvolutionTask ? 'check-circle' : 'circle-o'}
              size={22}
              color={isEvolutionTask ? '#FFFFFF' : colors.tabIconDefault}
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.createButton, { backgroundColor: colors.tint }]}
          onPress={handleCreate}
          disabled={isLoading}
        >
          <Text style={styles.createButtonText}>
            {isLoading ? '作成中...' : 'タスクを作成'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  input: {
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  textArea: {
    height: 100,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  genreGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  genreCard: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
  },
  genreLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  genrePoints: {
    fontSize: 12,
  },
  repeatButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  repeatButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  repeatButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  weekdayButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  weekdayButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  weekdayButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  evolutionToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  evolutionTextContainer: {
    flex: 1,
  },
  evolutionLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  evolutionHint: {
    fontSize: 12,
    marginTop: 2,
  },
  createButton: {
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
