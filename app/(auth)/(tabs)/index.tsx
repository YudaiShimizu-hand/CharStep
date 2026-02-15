import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { TaskItem } from '@/src/components';
import LevelUpOverlay from '@/src/components/LevelUpOverlay';
import { useAuthStore, useCharacterStore, useTaskStore } from '@/src/stores';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { profile, fetchProfile } = useAuthStore();
  const { todaysTasks, tasks, fetchTasks, completeTask, isLoading } = useTaskStore();
  const { mainCharacter, addExpToCharacter, checkEvolutionAndAcquire, fetchUserCharacters } = useCharacterStore();

  const [refreshing, setRefreshing] = useState(false);
  const [completingTaskId, setCompletingTaskId] = useState<string | null>(null);
  const [levelUpInfo, setLevelUpInfo] = useState<{
    visible: boolean;
    characterImageUrl?: string;
    newLevel: number;
    isEvolution: boolean;
  } | null>(null);

  useEffect(() => {
    fetchTasks();
    fetchUserCharacters();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchTasks(), fetchProfile()]);
    setRefreshing(false);
  };

  const handleCompleteTask = async (taskId: string) => {
    setCompletingTaskId(taskId);
    try {
      const task = tasks.find(t => t.id === taskId);
      const points = await completeTask(taskId);

      // 進化タスクの場合はポイントなし、EXPも付与しない
      // 代わりにキャラクター獲得判定を行う
      if (task?.is_evolution_task) {
        const { acquired, newCharacter } = await checkEvolutionAndAcquire();
        if (acquired && newCharacter) {
          Alert.alert(
            '新キャラクター獲得！',
            `${newCharacter.name}が仲間になった！`,
            [{ text: 'やった！' }]
          );
        } else if (mainCharacter && mainCharacter.current_level < 10) {
          Alert.alert(
            '進化タスク達成！',
            `キャラクターがレベル10になると新キャラを獲得できます（現在Lv.${mainCharacter.current_level}）`,
            [{ text: 'OK' }]
          );
        } else {
          Alert.alert(
            '進化タスク達成！',
            '獲得できるキャラクターがもうありません',
            [{ text: 'OK' }]
          );
        }
      } else {
        // メインキャラクターにEXP付与
        if (mainCharacter) {
          const result = await addExpToCharacter(mainCharacter.id, points);
          // addExp後のstoreから最新のmainCharacterを取得
          const updatedCharacter = useCharacterStore.getState().mainCharacter;
          if (result.evolved || result.leveledUp) {
            setLevelUpInfo({
              visible: true,
              characterImageUrl: updatedCharacter?.currentLevelData?.image_url,
              newLevel: updatedCharacter?.current_level ?? mainCharacter.current_level,
              isEvolution: result.evolved,
            });
          } else {
            Alert.alert('タスク完了！', `+${points}ポイント獲得！\n${mainCharacter.character.name}にEXP +${points}`, [{ text: 'OK' }]);
          }
        } else {
          Alert.alert('タスク完了！', `+${points}ポイント獲得！`, [{ text: 'OK' }]);
        }
      }
      await fetchProfile();
    } catch (error) {
      Alert.alert('エラー', (error as Error).message);
    } finally {
      setCompletingTaskId(null);
    }
  };

  const completedCount = todaysTasks.filter(t => t.isCompletedToday).length;
  const totalCount = todaysTasks.length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View style={styles.streakContainer}>
          <FontAwesome name="fire" size={24} color={colors.tint} />
          <Text style={[styles.streakText, { color: colors.text }]}>
            {profile?.current_streak ?? 0}日連続
          </Text>
        </View>
        <View style={styles.pointsContainer}>
          <FontAwesome name="diamond" size={20} color={colors.secondary} />
          <Text style={[styles.pointsText, { color: colors.text }]}>
            {profile?.total_points ?? 0} pt
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>今日のタスク</Text>
            <Text style={[styles.progressText, { color: colors.tabIconDefault }]}>
              {completedCount} / {totalCount} 完了
            </Text>
          </View>
          <Link href="/(auth)/task/create" asChild>
            <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.tint }]}>
              <FontAwesome name="plus" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </Link>
        </View>

        {totalCount > 0 && (
          <View style={styles.progressBarContainer}>
            <View style={[styles.progressBarBackground, { backgroundColor: colors.border }]}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    backgroundColor: colors.success,
                    width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%`,
                  },
                ]}
              />
            </View>
          </View>
        )}

        {todaysTasks.length === 0 ? (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <FontAwesome name="list-alt" size={48} color={colors.tabIconDefault} />
            <Text style={[styles.emptyText, { color: colors.tabIconDefault }]}>
              タスクがありません
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.tabIconDefault }]}>
              右上の + ボタンから追加しましょう
            </Text>
          </View>
        ) : (
          <FlatList
            data={todaysTasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskItem
                task={item}
                onComplete={handleCompleteTask}
                isLoading={completingTaskId === item.id}
              />
            )}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.tint}
              />
            }
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
      {levelUpInfo && (
        <LevelUpOverlay
          visible={levelUpInfo.visible}
          characterImageUrl={levelUpInfo.characterImageUrl}
          newLevel={levelUpInfo.newLevel}
          isEvolution={levelUpInfo.isEvolution}
          onClose={() => setLevelUpInfo(null)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  streakContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streakText: {
    fontSize: 18,
    fontWeight: '600',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressText: {
    fontSize: 14,
    marginTop: 2,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressBarContainer: {
    marginBottom: 16,
  },
  progressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  listContent: {
    paddingBottom: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    marginBottom: 20,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
  },
});
