import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useCharacterStore } from '@/src/stores';
import CharacterImage from '@/src/components/CharacterImage';

export default function CharacterDetailScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const { userCharacters, characterLevels, setMainCharacter, isLoading } = useCharacterStore();

  const userCharacter = userCharacters.find(uc => uc.id === id);

  if (!userCharacter) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, { color: colors.text }]}>
            キャラクターが見つかりません
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const charLevels = characterLevels
    .filter(l => l.character_id === userCharacter.character_id)
    .sort((a, b) => a.level - b.level);

  const getExpProgress = () => {
    if (!userCharacter.nextLevelData) return 100;
    const currentExp = userCharacter.current_exp;
    const currentRequired = userCharacter.currentLevelData.required_exp;
    const nextRequired = userCharacter.nextLevelData.required_exp;
    const expInLevel = currentExp - currentRequired;
    const expNeeded = nextRequired - currentRequired;
    return Math.min(100, (expInLevel / expNeeded) * 100);
  };

  const handleSetMain = async () => {
    if (userCharacter.is_main) return;

    Alert.alert(
      'メインキャラクターに設定',
      `${userCharacter.character.name}をメインキャラクターに設定しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '設定',
          onPress: async () => {
            try {
              await setMainCharacter(userCharacter.id);
              Alert.alert('完了', 'メインキャラクターを変更しました');
            } catch {
              Alert.alert('エラー', '設定に失敗しました');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={[styles.characterCard, { backgroundColor: colors.card }]}>
          <View style={styles.characterImageContainer}>
            <View style={[styles.characterPlaceholder, { backgroundColor: colors.border }]}>
              <CharacterImage imageUrl={userCharacter.currentLevelData?.image_url} size={140} fallbackColor={colors.tabIconDefault} />
              {userCharacter.is_evolved && (
                <View style={[styles.evolvedBadge, { backgroundColor: colors.tint }]}>
                  <FontAwesome name="star" size={16} color="#FFFFFF" />
                </View>
              )}
            </View>
          </View>

          <Text style={[styles.characterName, { color: colors.text }]}>
            {userCharacter.character.name}
          </Text>

          <View style={styles.rarityContainer}>
            {Array.from({ length: userCharacter.character.rarity }).map((_, i) => (
              <FontAwesome key={i} name="star" size={20} color="#FFD700" />
            ))}
          </View>

          {userCharacter.character.description && (
            <Text style={[styles.description, { color: colors.tabIconDefault }]}>
              {userCharacter.character.description}
            </Text>
          )}

          {userCharacter.character.element && (
            <View style={[styles.elementBadge, { backgroundColor: colors.secondary + '20' }]}>
              <Text style={[styles.elementText, { color: colors.secondary }]}>
                {userCharacter.character.element}
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.statsCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>ステータス</Text>

          <View style={styles.levelSection}>
            <View style={styles.levelRow}>
              <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
                レベル
              </Text>
              <Text style={[styles.levelValue, { color: colors.text }]}>
                {userCharacter.current_level} / 10
              </Text>
            </View>

            <View style={styles.expBar}>
              <View style={[styles.expBarBackground, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.expBarFill,
                    { backgroundColor: colors.tint, width: `${getExpProgress()}%` },
                  ]}
                />
              </View>
            </View>

            <View style={styles.expRow}>
              <Text style={[styles.expLabel, { color: colors.tabIconDefault }]}>
                経験値
              </Text>
              <Text style={[styles.expValue, { color: colors.text }]}>
                {userCharacter.current_exp}
                {userCharacter.nextLevelData && ` / ${userCharacter.nextLevelData.required_exp}`}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
                進化状態
              </Text>
              <Text style={[styles.statValue, { color: userCharacter.is_evolved ? colors.success : colors.text }]}>
                {userCharacter.is_evolved ? '進化済み' : '未進化'}
              </Text>
            </View>

            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: colors.tabIconDefault }]}>
                入手日
              </Text>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {new Date(userCharacter.obtained_at).toLocaleDateString('ja-JP')}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.levelsCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>レベル一覧</Text>

          <View style={styles.levelsList}>
            {charLevels.map((level, index) => {
              const isCurrentLevel = level.level === userCharacter.current_level;
              const isUnlocked = level.level <= userCharacter.current_level;

              return (
                <View
                  key={level.id}
                  style={[
                    styles.levelItem,
                    {
                      backgroundColor: isCurrentLevel
                        ? colors.tint + '20'
                        : 'transparent',
                      borderColor: isCurrentLevel ? colors.tint : colors.border,
                    },
                  ]}
                >
                  <View style={styles.levelItemLeft}>
                    <View
                      style={[
                        styles.levelBadge,
                        {
                          backgroundColor: isUnlocked ? colors.tint : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.levelBadgeText}>{level.level}</Text>
                    </View>
                    <View style={styles.levelInfo}>
                      <Text
                        style={[
                          styles.levelTitle,
                          { color: isUnlocked ? colors.text : colors.tabIconDefault },
                        ]}
                      >
                        レベル {level.level}
                        {level.is_evolved && ' (進化形態)'}
                      </Text>
                      <Text style={[styles.levelExp, { color: colors.tabIconDefault }]}>
                        必要経験値: {level.required_exp}
                      </Text>
                    </View>
                  </View>

                  {isUnlocked ? (
                    <FontAwesome name="check-circle" size={20} color={colors.success} />
                  ) : (
                    <FontAwesome name="lock" size={20} color={colors.tabIconDefault} />
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {!userCharacter.is_main && (
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: colors.tint }]}
            onPress={handleSetMain}
            disabled={isLoading}
          >
            <FontAwesome name="star" size={18} color="#FFFFFF" />
            <Text style={styles.mainButtonText}>
              メインキャラクターに設定
            </Text>
          </TouchableOpacity>
        )}

        {userCharacter.is_main && (
          <View style={[styles.mainBadge, { backgroundColor: colors.success + '20' }]}>
            <FontAwesome name="star" size={16} color={colors.success} />
            <Text style={[styles.mainBadgeText, { color: colors.success }]}>
              メインキャラクター
            </Text>
          </View>
        )}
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
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    fontSize: 16,
  },
  characterCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  characterImageContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  characterPlaceholder: {
    width: 180,
    height: 180,
    borderRadius: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  evolvedBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterName: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  rarityContainer: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  elementBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  elementText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  levelSection: {
    marginBottom: 16,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
  },
  levelValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  expBar: {
    marginBottom: 8,
  },
  expBarBackground: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  expBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  expRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  expLabel: {
    fontSize: 12,
  },
  expValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  levelsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  levelsList: {
    gap: 8,
  },
  levelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  levelItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  levelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  levelBadgeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  levelInfo: {
    flex: 1,
  },
  levelTitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  levelExp: {
    fontSize: 12,
    marginTop: 2,
  },
  mainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  mainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    marginBottom: 16,
  },
  mainBadgeText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
