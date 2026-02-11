import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, RefreshControl, SectionList } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuthStore, useHistoryStore } from '@/src/stores';
import { TaskGenre } from '@/src/types';

const GENRE_CONFIG: Record<TaskGenre, { icon: string; color: string; label: string }> = {
  dream: { icon: 'star', color: '#FFD700', label: '夢' },
  goal: { icon: 'flag', color: '#4ECDC4', label: '目標' },
  daily: { icon: 'refresh', color: '#95A5A6', label: '日課' },
};

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { profile } = useAuthStore();
  const { history, dailyStats, fetchHistory, fetchDailyStats, isLoading } = useHistoryStore();

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHistory();
    fetchDailyStats();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchHistory(), fetchDailyStats()]);
    setRefreshing(false);
  };

  const getTotalCompletedThisMonth = () => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return dailyStats
      .filter(s => new Date(s.date) >= firstDayOfMonth)
      .reduce((sum, s) => sum + s.completed, 0);
  };

  const getTotalPointsThisMonth = () => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    return dailyStats
      .filter(s => new Date(s.date) >= firstDayOfMonth)
      .reduce((sum, s) => sum + s.points, 0);
  };

  const getCompletionRate = () => {
    const last7Days = dailyStats.slice(-7);
    if (last7Days.length === 0) return 0;
    const activeDays = last7Days.filter(s => s.completed > 0).length;
    return Math.round((activeDays / 7) * 100);
  };

  // Group history by date
  const groupedHistory = history.reduce((groups, item) => {
    const date = new Date(item.created_at).toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(item);
    return groups;
  }, {} as Record<string, typeof history>);

  const sections = Object.entries(groupedHistory).map(([date, data]) => ({
    title: date,
    data,
  }));

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.tint}
          />
        }
      >
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <FontAwesome name="diamond" size={24} color={colors.secondary} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {profile?.total_points ?? 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              累計ポイント
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <FontAwesome name="fire" size={24} color={colors.tint} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {profile?.longest_streak ?? 0}
            </Text>
            <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              最長連続日数
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <FontAwesome name="check-circle" size={24} color={colors.success} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {getTotalCompletedThisMonth()}
            </Text>
            <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              今月の達成数
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: colors.card }]}>
            <FontAwesome name="pie-chart" size={24} color={colors.warning} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {getCompletionRate()}%
            </Text>
            <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
              週間達成率
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>達成履歴</Text>

          {history.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <FontAwesome name="history" size={48} color={colors.tabIconDefault} />
              <Text style={[styles.emptyText, { color: colors.tabIconDefault }]}>
                履歴がありません
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.tabIconDefault }]}>
                タスクを達成すると記録されます
              </Text>
            </View>
          ) : (
            sections.map((section) => (
              <View key={section.title} style={styles.historySection}>
                <Text style={[styles.dateHeader, { color: colors.text }]}>
                  {section.title}
                </Text>
                {section.data.map((item) => {
                  const genre = (item.task?.genre || 'daily') as TaskGenre;
                  const config = GENRE_CONFIG[genre];
                  return (
                    <View
                      key={item.id}
                      style={[styles.historyItem, { backgroundColor: colors.card }]}
                    >
                      <View
                        style={[
                          styles.historyIcon,
                          { backgroundColor: config.color + '20' },
                        ]}
                      >
                        <FontAwesome
                          name={config.icon as any}
                          size={16}
                          color={config.color}
                        />
                      </View>
                      <View style={styles.historyContent}>
                        <Text style={[styles.historyTitle, { color: colors.text }]} numberOfLines={1}>
                          {item.task?.title ?? 'タスク'}
                        </Text>
                        <Text style={[styles.historyTime, { color: colors.tabIconDefault }]}>
                          {new Date(item.created_at).toLocaleTimeString('ja-JP', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </Text>
                      </View>
                      <View style={[styles.pointsBadge, { backgroundColor: colors.tint + '20' }]}>
                        <Text style={[styles.pointsText, { color: colors.tint }]}>
                          +{item.points_earned}pt
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            ))
          )}
        </View>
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
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  emptyState: {
    paddingVertical: 48,
    borderRadius: 16,
    alignItems: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: 14,
  },
  historySection: {
    marginBottom: 20,
  },
  dateHeader: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  historyIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  historyContent: {
    flex: 1,
  },
  historyTitle: {
    fontSize: 15,
    fontWeight: '500',
  },
  historyTime: {
    fontSize: 12,
    marginTop: 2,
  },
  pointsBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
