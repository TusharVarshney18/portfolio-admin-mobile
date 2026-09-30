import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '@/components/Header';
import { Card, EmptyState, ErrorState, Pill, Skeleton } from '@/components/ui';
import { Lead, leads } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { timeAgo } from '@/lib/format';

type Filter = 'all' | 'unread' | 'read';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
];

export default function LeadsScreen() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const query = useInfiniteQuery({
    queryKey: ['leads', 'list', search, filter],
    queryFn: ({ pageParam = 1 }) =>
      leads.list({
        search: search || undefined,
        status: filter === 'all' ? undefined : filter,
        page: pageParam,
        limit: 20,
      }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((sum, p) => sum + p.data.length, 0);
      return loaded < last.total ? pages.length + 1 : undefined;
    },
  });

  const items = query.data?.pages.flatMap((p) => p.data) ?? [];
  const total = query.data?.pages[0]?.total ?? 0;

  const renderItem = ({ item }: { item: Lead }) => (
    <Pressable
      onPress={() => router.push(`/lead/${item.id}`)}
      style={styles.row}
    >
      <View style={[styles.avatar, item.isRead && styles.avatarRead]}>
        <Text style={styles.initial}>{item.name.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.body}>
        <View style={styles.top}>
          <Text style={styles.name} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
        </View>
        <Text style={styles.message} numberOfLines={2}>
          {item.message}
        </Text>
      </View>
      {!item.isRead ? <View style={styles.dot} /> : null}
    </Pressable>
  );

  return (
    <View style={styles.root}>
      <Header title="Leads" subtitle={`${total} messages`} />
      <View style={styles.searchWrap}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search leads..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
          {search ? (
            <Pressable onPress={() => setSearch('')} hitSlop={10}>
              <Ionicons name="close-circle" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Pressable key={f.key} onPress={() => setFilter(f.key)}>
              <Pill
                label={f.label}
                color={active ? colors.bg : colors.textSecondary}
                softColor={active ? colors.text : colors.surface}
              />
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => query.refetch()}
            tintColor={colors.accent}
          />
        }
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) query.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        ListEmptyComponent={
          query.isLoading ? (
            <View style={styles.skeletonWrap}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} style={styles.skeleton} />
              ))}
            </View>
          ) : query.isError ? (
            <ErrorState message="Could not load leads. Pull to retry." />
          ) : (
            <EmptyState
              icon="mail-open-outline"
              title="No leads found"
              subtitle="Try a different search or filter."
            />
          )
        }
        ListFooterComponent={
          query.isFetchingNextPage ? (
            <Skeleton style={styles.footerSkeleton} />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  searchWrap: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    height: 48,
  },
  searchInput: { flex: 1, color: colors.text, fontSize: 15 },
  filters: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 120 },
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
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRead: { backgroundColor: colors.surfaceStrong },
  initial: { color: colors.text, fontSize: 16, fontWeight: '700' },
  body: { flex: 1, gap: 3 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 },
  time: { color: colors.textMuted, fontSize: 11 },
  message: { color: colors.textSecondary, fontSize: 13 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: colors.accent },
  skeleton: { height: 76, marginBottom: spacing.sm },
  skeletonWrap: { paddingTop: spacing.sm },
  footerSkeleton: { height: 60, marginTop: spacing.sm },
});
