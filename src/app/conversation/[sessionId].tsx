import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Header } from '@/components/Header';
import { EmptyState, ErrorState, Loading } from '@/components/ui';
import { conversations } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';
import { formatDateTime } from '@/lib/format';

export default function ConversationDetailScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();

  const query = useQuery({
    queryKey: ['conversations', sessionId],
    queryFn: () => conversations.messages(sessionId),
  });

  const messages = query.data?.data ?? [];

  return (
    <View style={styles.root}>
      <Header title="Conversation" showBack />
      {query.isLoading ? (
        <Loading />
      ) : query.isError ? (
        <ErrorState message="Could not load this conversation." />
      ) : (
        <FlatList
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isUser = item.sender === 'user';
            return (
              <View style={[styles.bubbleRow, isUser ? styles.rowEnd : styles.rowStart]}>
                <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
                  <Text style={[styles.bubbleText, isUser && styles.userText]}>{item.text}</Text>
                  <Text style={[styles.bubbleTime, isUser && styles.userTime]}>
                    {formatDateTime(item.createdAt)}
                  </Text>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <EmptyState icon="chatbubble-outline" title="No messages" />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  listContent: { padding: spacing.lg, paddingBottom: 60, gap: spacing.md },
  bubbleRow: { flexDirection: 'row' },
  rowStart: { justifyContent: 'flex-start' },
  rowEnd: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '82%',
    padding: spacing.lg,
    borderRadius: radius.md,
  },
  userBubble: {
    backgroundColor: colors.text,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { color: colors.text, fontSize: 14, lineHeight: 21 },
  userText: { color: colors.bg },
  bubbleTime: { color: colors.textMuted, fontSize: 10, marginTop: 6 },
  userTime: { color: colors.textMuted },
});
