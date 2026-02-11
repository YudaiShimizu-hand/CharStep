import React from 'react';
import { StyleSheet, View, Text, SafeAreaView, ScrollView, TouchableOpacity, Alert } from 'react-native';
import FontAwesome from '@expo/vector-icons/FontAwesome';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useAuthStore } from '@/src/stores';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { profile, signOut, isLoading } = useAuthStore();

  const handleSignOut = () => {
    Alert.alert(
      'ログアウト',
      'ログアウトしますか？',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: 'ログアウト',
          style: 'destructive',
          onPress: signOut,
        },
      ]
    );
  };

  const menuItems = [
    {
      title: 'アカウント',
      items: [
        { icon: 'user', label: 'プロフィール編集', onPress: () => {} },
        { icon: 'bell', label: '通知設定', onPress: () => {} },
      ],
    },
    {
      title: 'プレミアム',
      items: [
        {
          icon: 'star',
          label: profile?.is_premium ? 'プレミアム会員' : 'プレミアムに登録',
          onPress: () => {},
          badge: profile?.is_premium ? '有効' : undefined,
        },
      ],
    },
    {
      title: 'その他',
      items: [
        { icon: 'question-circle', label: 'ヘルプ', onPress: () => {} },
        { icon: 'info-circle', label: 'このアプリについて', onPress: () => {} },
        { icon: 'file-text', label: '利用規約', onPress: () => {} },
        { icon: 'shield', label: 'プライバシーポリシー', onPress: () => {} },
      ],
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {menuItems.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.tabIconDefault }]}>
              {section.title}
            </Text>
            <View style={[styles.menuGroup, { backgroundColor: colors.card }]}>
              {section.items.map((item, itemIndex) => (
                <TouchableOpacity
                  key={itemIndex}
                  style={[
                    styles.menuItem,
                    itemIndex < section.items.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                  onPress={item.onPress}
                >
                  <View style={styles.menuItemLeft}>
                    <FontAwesome
                      name={item.icon as any}
                      size={20}
                      color={colors.text}
                      style={styles.menuIcon}
                    />
                    <Text style={[styles.menuLabel, { color: colors.text }]}>
                      {item.label}
                    </Text>
                  </View>
                  <View style={styles.menuItemRight}>
                    {'badge' in item && item.badge && (
                      <Text style={[styles.badge, { backgroundColor: colors.success }]}>
                        {item.badge}
                      </Text>
                    )}
                    <FontAwesome name="chevron-right" size={14} color={colors.tabIconDefault} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.signOutButton, { backgroundColor: colors.card }]}
          onPress={handleSignOut}
          disabled={isLoading}
        >
          <Text style={[styles.signOutText, { color: colors.error }]}>
            ログアウト
          </Text>
        </TouchableOpacity>

        <Text style={[styles.version, { color: colors.tabIconDefault }]}>
          Version 1.0.0
        </Text>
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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 16,
  },
  menuGroup: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuIcon: {
    width: 24,
  },
  menuLabel: {
    fontSize: 16,
    marginLeft: 12,
  },
  menuItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    fontSize: 12,
    color: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  signOutButton: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  signOutText: {
    fontSize: 16,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 13,
  },
});
