import React, { useEffect } from 'react';
import { StyleSheet, View, Text, SafeAreaView, TouchableOpacity, ScrollView, RefreshControl } from 'react-native';
import { Link } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useCharacterStore } from '@/src/stores';
import CharacterImage from '@/src/components/CharacterImage';

export default function CharacterScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const {
    mainCharacter,
    userCharacters,
    characters,
    fetchCharacters,
    fetchUserCharacters,
    isLoading,
  } = useCharacterStore();

  const [refreshing, setRefreshing] = React.useState(false);

  useEffect(() => {
    fetchCharacters();
    fetchUserCharacters();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchCharacters(), fetchUserCharacters()]);
    setRefreshing(false);
  };

  const getExpProgress = () => {
    if (!mainCharacter || !mainCharacter.nextLevelData) return 100;
    const currentExp = mainCharacter.current_exp;
    const currentRequired = mainCharacter.currentLevelData.required_exp;
    const nextRequired = mainCharacter.nextLevelData.required_exp;
    const expInLevel = currentExp - currentRequired;
    const expNeeded = nextRequired - currentRequired;
    return Math.min(100, (expInLevel / expNeeded) * 100);
  };

  const getExpText = () => {
    if (!mainCharacter) return '0 / 100';
    if (!mainCharacter.nextLevelData) return `${mainCharacter.current_exp} (MAX)`;
    const currentExp = mainCharacter.current_exp;
    const nextRequired = mainCharacter.nextLevelData.required_exp;
    return `${currentExp} / ${nextRequired}`;
  };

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
        {mainCharacter ? (
          <Link href={`/(auth)/character/${mainCharacter.id}`} asChild>
            <TouchableOpacity style={[styles.characterCard, { backgroundColor: colors.card }]}>
              <View style={styles.characterImageContainer}>
                <View style={[styles.characterPlaceholder, { backgroundColor: colors.border }]}>
                  <CharacterImage imageUrl={mainCharacter.currentLevelData?.image_url} size={120} fallbackColor={colors.tabIconDefault} />
                  {mainCharacter.is_evolved && (
                    <View style={[styles.evolvedBadge, { backgroundColor: colors.tint }]}>
                      <FontAwesome name="star" size={12} color="#FFFFFF" />
                    </View>
                  )}
                </View>
              </View>

              <Text style={[styles.characterName, { color: colors.text }]}>
                {mainCharacter.character.name}
              </Text>

              <View style={styles.rarityContainer}>
                {Array.from({ length: mainCharacter.character.rarity }).map((_, i) => (
                  <FontAwesome key={i} name="star" size={16} color="#FFD700" />
                ))}
              </View>

              <View style={styles.levelContainer}>
                <Text style={[styles.levelLabel, { color: colors.tabIconDefault }]}>Lv.</Text>
                <Text style={[styles.levelValue, { color: colors.text }]}>
                  {mainCharacter.current_level}
                </Text>
              </View>

              <View style={styles.expContainer}>
                <View style={[styles.expBarBackground, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.expBarFill,
                      { backgroundColor: colors.tint, width: `${getExpProgress()}%` },
                    ]}
                  />
                </View>
                <Text style={[styles.expText, { color: colors.tabIconDefault }]}>
                  {getExpText()} EXP
                </Text>
              </View>

              {mainCharacter.character.element && (
                <View style={[styles.elementBadge, { backgroundColor: colors.secondary + '20' }]}>
                  <Text style={[styles.elementText, { color: colors.secondary }]}>
                    {mainCharacter.character.element}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </Link>
        ) : (
          <View style={[styles.characterCard, { backgroundColor: colors.card }]}>
            <View style={styles.characterImageContainer}>
              <View style={[styles.characterPlaceholder, { backgroundColor: colors.border }]}>
                <FontAwesome name="question" size={80} color={colors.tabIconDefault} />
              </View>
            </View>
            <Text style={[styles.noCharacterText, { color: colors.tabIconDefault }]}>
              キャラクターがいません
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>図鑑</Text>
          <View style={styles.collectionGrid}>
            {characters.map((char) => {
              const owned = userCharacters.some(uc => uc.character_id === char.id);
              return (
                <TouchableOpacity
                  key={char.id}
                  style={[
                    styles.collectionItem,
                    { backgroundColor: owned ? colors.card : colors.border },
                  ]}
                  disabled={!owned}
                >
                  {owned ? (
                    <>
                      <CharacterImage imageUrl={(() => {
                        const uc = userCharacters.find(u => u.character_id === char.id);
                        return uc?.currentLevelData?.image_url;
                      })()} size={48} fallbackColor={colors.text} />
                      <Text style={[styles.collectionName, { color: colors.text }]} numberOfLines={1}>
                        {char.name}
                      </Text>
                    </>
                  ) : (
                    <FontAwesome name="question" size={32} color={colors.tabIconDefault} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {userCharacters.length > 1 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>所持キャラクター</Text>
            <View style={styles.ownedList}>
              {userCharacters.filter(uc => !uc.is_main).map((uc) => (
                <Link key={uc.id} href={`/(auth)/character/${uc.id}`} asChild>
                  <TouchableOpacity
                    style={[styles.ownedItem, { backgroundColor: colors.card }]}
                  >
                    <View style={[styles.ownedAvatar, { backgroundColor: colors.border }]}>
                      <CharacterImage imageUrl={uc.currentLevelData?.image_url} size={40} fallbackColor={colors.text} />
                    </View>
                    <View style={styles.ownedInfo}>
                      <Text style={[styles.ownedName, { color: colors.text }]}>
                        {uc.character.name}
                      </Text>
                      <Text style={[styles.ownedLevel, { color: colors.tabIconDefault }]}>
                        Lv. {uc.current_level}
                      </Text>
                    </View>
                    <FontAwesome name="chevron-right" size={16} color={colors.tabIconDefault} />
                  </TouchableOpacity>
                </Link>
              ))}
            </View>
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
  characterCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  characterImageContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  characterPlaceholder: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  evolvedBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  characterName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noCharacterText: {
    fontSize: 16,
    marginTop: 16,
  },
  rarityContainer: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  levelLabel: {
    fontSize: 16,
  },
  levelValue: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  expContainer: {
    width: '100%',
    alignItems: 'center',
  },
  expBarBackground: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  expBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  expText: {
    fontSize: 14,
  },
  elementBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  elementText: {
    fontSize: 14,
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  collectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  collectionItem: {
    width: 72,
    height: 88,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
  },
  collectionName: {
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  ownedList: {
    gap: 12,
  },
  ownedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
  },
  ownedAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ownedInfo: {
    flex: 1,
  },
  ownedName: {
    fontSize: 16,
    fontWeight: '500',
  },
  ownedLevel: {
    fontSize: 14,
    marginTop: 2,
  },
});
