import React from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { Card, EmptyState, ErrorState, Skeleton } from '@/components/ui';
import { conversations } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { timeAgo } from '@/lib/format';

export default function ConversationsScreen() {
  const router = useRouter();
  const query = useQuery({ queryKey: ['conversations'], queryFn: conversations.list });

  const items = query.data?.data ?? [];

  return (
    <View style={styles.root}>
      <Header title="Chats" subtitle="Portfolio assistant conversations" />
      <FlatList
        data={items}
        keyExtractor={(item) => item.sessionId}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl refreshing={query.isRefetching} onRefresh={() => query.refetch()} tintColor={colors.accent} />
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push(`/conversation/${item.sessionId}`)}
            style={styles.row}
          >
            <View style={styles.iconWrap}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.accent} />
            </View>
            <View style={styles.body}>
              <Text style={styles.title} numberOfLines={1}>
                {item.sessionId}
              </Text>
              <Text style={styles.subtitle}>{item._count._all} messages</Text>
            </View>
            <Text style={styles.time}>
              {item._max.createdAt ? timeAgo(item._max.createdAt) : ''}
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        )}
        ListEmptyComponent={
          query.isLoading ? (
            <View style={styles.skeletonWrap}>
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} style={styles.skeleton} />
              ))}
            </View>
          ) : query.isError ? (
            <ErrorState message="Could not load conversations." />
          ) : (
            <EmptyState
              icon="chatbubbles-outline"
              title="No conversations yet"
              subtitle="When visitors chat with your portfolio assistant, sessions appear here."
            />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  listContent: { padding: spacing.lg, paddingBottom: 120 },
  separator: { height: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
  title: { color: colors.text, fontSize: 14, fontWeight: '600' },
  subtitle: { color: colors.textMuted, fontSize: 12 },
  time: { color: colors.textMuted, fontSize: 11 },
  skeleton: { height: 70, marginBottom: spacing.sm },
  skeletonWrap: { paddingTop: spacing.sm },
});
