import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="task/create"
        options={{
          title: 'タスク作成',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="task/[id]"
        options={{
          title: 'タスク編集',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="character/[id]"
        options={{
          title: 'キャラクター詳細',
          headerBackTitle: '一覧',
        }}
      />
    </Stack>
  );
}
