import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Link } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { Task, TaskGenre } from '@/src/types';

interface TaskItemProps {
  task: Task & { isCompletedToday: boolean };
  onComplete: (taskId: string) => void;
  isLoading?: boolean;
}

const GENRE_CONFIG: Record<TaskGenre, { icon: string; color: string }> = {
  dream: { icon: 'star', color: '#FFD700' },
  goal: { icon: 'flag', color: '#4ECDC4' },
  daily: { icon: 'refresh', color: '#95A5A6' },
};

export function TaskItem({ task, onComplete, isLoading }: TaskItemProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const genreConfig = GENRE_CONFIG[task.genre];
  const isCompleted = task.isCompletedToday;

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <TouchableOpacity
        style={[
          styles.checkbox,
          {
            backgroundColor: isCompleted ? colors.success : 'transparent',
            borderColor: isCompleted ? colors.success : colors.border,
          },
        ]}
        onPress={() => !isCompleted && onComplete(task.id)}
        disabled={isCompleted || isLoading}
      >
        {isCompleted && (
          <FontAwesome name="check" size={14} color="#FFFFFF" />
        )}
      </TouchableOpacity>

      <Link href={`/(auth)/task/${task.id}`} asChild>
        <TouchableOpacity style={styles.content} disabled={isLoading}>
          <View style={styles.titleRow}>
            <FontAwesome
              name={genreConfig.icon as any}
              size={14}
              color={genreConfig.color}
              style={styles.genreIcon}
            />
            <Text
              style={[
                styles.title,
                {
                  color: isCompleted ? colors.tabIconDefault : colors.text,
                  textDecorationLine: isCompleted ? 'line-through' : 'none',
                },
              ]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
          </View>

          {task.description && (
            <Text
              style={[styles.description, { color: colors.tabIconDefault }]}
              numberOfLines={1}
            >
              {task.description}
            </Text>
          )}

          <View style={styles.footer}>
            <View style={[styles.pointsBadge, { backgroundColor: colors.tint + '20' }]}>
              <Text style={[styles.pointsText, { color: colors.tint }]}>
                +{task.points}pt
              </Text>
            </View>

            {task.repeat_type !== 'none' && (
              <View style={styles.repeatBadge}>
                <FontAwesome
                  name="repeat"
                  size={10}
                  color={colors.tabIconDefault}
                />
                <Text style={[styles.repeatText, { color: colors.tabIconDefault }]}>
                  {task.repeat_type === 'daily' ? '毎日' : '毎週'}
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  genreIcon: {
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    flex: 1,
  },
  description: {
    fontSize: 14,
    marginBottom: 8,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pointsText: {
    fontSize: 12,
    fontWeight: '600',
  },
  repeatBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  repeatText: {
    fontSize: 12,
  },
});
