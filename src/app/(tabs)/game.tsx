import React, { useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { LineChart } from 'react-native-gifted-charts';
import { Header } from '@/components/Header';
import {
  Card,
  EmptyState,
  ErrorState,
  SectionTitle,
  Skeleton,
  StatCard,
} from '@/components/ui';
import { FadeIn } from '@/components/FadeIn';
import { ApiError, onestroke, type OneStrokeAnalytics } from '@/lib/api';
import { colors, radius, spacing } from '@/lib/theme';

const RANGES = [7, 30, 90] as const;

function pct(value: number) {
  return `${Math.round(value * 100)}%`;
}

function fmtDuration(seconds: number) {
  if (!seconds) return '—';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  return `${(seconds / 60).toFixed(1)}m`;
}

function fmtDay(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function countryFlag(code: string) {
  const cc = code.toUpperCase();
  if (!/^[A-Z]{2}$/.test(cc) || cc === 'UN') return '🌍';
  return String.fromCodePoint(...[...cc].map((c) => 127397 + c.charCodeAt(0)));
}

function Bars({ items }: { items: { label: string; value: number }[] }) {
  const max = Math.max(1, ...items.map((item) => item.value));
  return (
    <>
      {items.map((item, index) => (
        <View key={`${item.label}-${index}`} style={[styles.barRow, index > 0 && styles.barDivider]}>
          <View style={styles.barLabelRow}>
            <Text style={styles.barLabel} numberOfLines={1}>
              {item.label}
            </Text>
            <Text style={styles.barValue}>{item.value}</Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                index % 3 === 1 && { backgroundColor: colors.success },
                index % 3 === 2 && { backgroundColor: colors.warning },
                { width: `${Math.max(3, Math.round((item.value / max) * 100))}%` },
              ]}
            />
          </View>
        </View>
      ))}
    </>
  );
}

function KeyRow({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.keyRow}>
      <Text style={styles.keyLabel}>{label}</Text>
      <Text style={styles.keyValue}>{value}</Text>
    </View>
  );
}

export default function OneStrokeScreen() {
  const [days, setDays] = useState<number>(7);
  const query = useQuery({
    queryKey: ['onestroke', 'analytics', days],
    queryFn: () => onestroke.analytics(days),
    refetchInterval: 30_000,
  });

  const errorMessage =
    query.error instanceof ApiError
      ? query.error.message
      : 'Could not load One Stroke analytics.';

  return (
    <View style={styles.root}>
      <Header title="One Stroke" subtitle="Live game analytics" />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching}
            onRefresh={() => query.refetch()}
            tintColor={colors.accent}
          />
        }
      >
        <View style={styles.rangeRow}>
          {RANGES.map((range) => {
            const active = range === days;
            return (
              <Pressable
                key={range}
                onPress={() => setDays(range)}
                style={[styles.rangePill, active && styles.rangePillActive]}
              >
                <Text style={[styles.rangeText, active && styles.rangeTextActive]}>
                  {range} days
                </Text>
              </Pressable>
            );
          })}
        </View>

        {query.isLoading ? (
          <GameSkeleton />
        ) : query.isError || !query.data ? (
          <Card style={styles.errorCard}>
            <ErrorState message={errorMessage} />
          </Card>
        ) : (
          <GameDashboard data={query.data} />
        )}
      </ScrollView>
    </View>
  );
}

function GameSkeleton() {
  return (
    <>
      <View style={styles.statsGrid}>
        <Skeleton style={styles.statSkeleton} />
        <Skeleton style={styles.statSkeleton} />
      </View>
      <View style={styles.statsGrid}>
        <Skeleton style={styles.statSkeleton} />
        <Skeleton style={styles.statSkeleton} />
      </View>
      <View style={styles.section}>
        <Skeleton style={styles.chartSkeleton} />
      </View>
    </>
  );
}

function GameDashboard({ data }: { data: OneStrokeAnalytics }) {
  const chartData = data.visits.byDay.map((point) => ({
    value: point.views,
    label: fmtDay(point.date),
  }));
  const noTraffic = data.visits.viewsInRange === 0 && data.visits.viewsAllTime === 0;
  const hasCountries = data.countries.length > 0;

  return (
    <>
      <View style={styles.statsGrid}>
        <FadeIn style={styles.statCol}>
          <StatCard
            icon="pulse"
            label="Active now"
            value={data.live.activeNow}
            accent={colors.success}
            soft={colors.successSoft}
          />
        </FadeIn>
        <FadeIn delay={60} style={styles.statCol}>
          <StatCard
            icon="game-controller"
            label="Live games"
            value={data.live.activeGames}
            accent={colors.accent}
            soft={colors.accentSoft}
          />
        </FadeIn>
      </View>

      <View style={styles.statsGrid}>
        <FadeIn delay={90} style={styles.statCol}>
          <StatCard icon="people" label="Total players" value={data.players.total} />
        </FadeIn>
        <FadeIn delay={120} style={styles.statCol}>
          <StatCard
            icon="person-add"
            label="New today"
            value={data.players.newToday}
            accent={colors.warning}
            soft={colors.warningSoft}
          />
        </FadeIn>
      </View>

      <View style={styles.statsGrid}>
        <FadeIn delay={150} style={styles.statCol}>
          <StatCard
            icon="eye"
            label={`Views · ${data.rangeDays}d`}
            value={data.visits.viewsInRange}
            accent={colors.accent}
            soft={colors.accentSoft}
          />
        </FadeIn>
        <FadeIn delay={180} style={styles.statCol}>
          <StatCard
            icon="people-outline"
            label={`Visitors · ${data.rangeDays}d`}
            value={data.visits.visitorsInRange}
            accent={colors.success}
            soft={colors.successSoft}
          />
        </FadeIn>
      </View>

      <View style={styles.statsGrid}>
        <FadeIn delay={210} style={styles.statCol}>
          <StatCard
            icon="checkmark-done"
            label="Games completed"
            value={data.games.completed}
            accent={colors.success}
            soft={colors.successSoft}
          />
        </FadeIn>
        <FadeIn delay={240} style={styles.statCol}>
          <StatCard
            icon="timer"
            label="Avg match"
            value={fmtDuration(data.games.avgDurationSeconds)}
            accent={colors.warning}
            soft={colors.warningSoft}
          />
        </FadeIn>
      </View>

      <View style={styles.section}>
        <SectionTitle>Page views — last {data.rangeDays} days</SectionTitle>
        <Card glow style={styles.chartCard}>
          {noTraffic ? (
            <EmptyState
              icon="pulse-outline"
              title="No traffic recorded yet"
              subtitle="First-party page views appear here as visitors use the game."
            />
          ) : (
            <LineChart
              data={chartData}
              height={180}
              thickness={2.5}
              color={colors.accent}
              startFillColor={colors.accentSoft}
              endFillColor="rgba(129,140,248,0)"
              startOpacity={0.4}
              endOpacity={0}
              noOfSections={4}
              yAxisColor="transparent"
              xAxisColor={colors.border}
              rulesColor={colors.border}
              hideDataPoints
              yAxisTextStyle={styles.axisText}
              xAxisLabelTextStyle={styles.axisText}
              initialSpacing={0}
              spacing={28}
            />
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Live & today</SectionTitle>
        <Card style={styles.keyCard}>
          <KeyRow label="Waiting rooms" value={data.live.waitingRooms} />
          <KeyRow label="Views today" value={data.visits.viewsToday} />
          <KeyRow label="Visitors today" value={data.visits.visitorsToday} />
          <KeyRow label="Games today" value={data.games.today} />
          <KeyRow label="Daily active (DAU)" value={data.players.dau} />
          <KeyRow label="Weekly active (WAU)" value={data.players.wau} />
          <KeyRow label="Monthly active (MAU)" value={data.players.mau} />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Games</SectionTitle>
        <Card style={styles.keyCard}>
          <KeyRow label="Total games" value={data.games.total} />
          <KeyRow label={`Games · ${data.rangeDays}d`} value={data.games.inRange} />
          <KeyRow label="Completion rate" value={pct(data.games.completionRate)} />
          <KeyRow label="Ghost games" value={data.games.ghostGames} />
          <KeyRow label="Team games" value={data.games.teamGames} />
        </Card>
        {data.games.byPack.length > 0 ? (
          <Card style={styles.listCard}>
            <Bars items={data.games.byPack.map((p) => ({ label: p.pack, value: p.games }))} />
          </Card>
        ) : (
          <Card style={styles.listCard}>
            <EmptyState icon="game-controller-outline" title="No games in this range" />
          </Card>
        )}
      </View>

      <View style={styles.section}>
        <SectionTitle>Engagement</SectionTitle>
        <Card style={styles.keyCard}>
          <KeyRow label="Chains (total)" value={data.engagement.chainsTotal} />
          <KeyRow label={`Chains · ${data.rangeDays}d`} value={data.engagement.chainsInRange} />
          <KeyRow label="Drawings" value={data.engagement.drawingsTotal} />
          <KeyRow label="Guesses" value={data.engagement.guessesTotal} />
          <KeyRow
            label="Exact guesses"
            value={`${data.engagement.exactGuesses} · ${pct(data.engagement.exactGuessRate)}`}
          />
        </Card>
        <Card style={styles.listCard}>
          <Bars
            items={[
              { label: '😂 Funny', value: data.votes.funny },
              { label: '😈 Cursed', value: data.votes.cursed },
              { label: '🧠 Genius', value: data.votes.genius },
            ]}
          />
          <Text style={styles.footnote}>
            {data.votes.total} total votes · {data.votes.inRange} in the last {data.rangeDays} days
          </Text>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Players by country</SectionTitle>
        <Card style={styles.listCard}>
          {hasCountries ? (
            <Bars
              items={data.countries.map((c) => ({
                label: `${countryFlag(c.country)} ${c.country}`,
                value: c.players,
              }))}
            />
          ) : (
            <EmptyState icon="globe-outline" title="No country data yet" />
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Social & moderation</SectionTitle>
        <Card style={styles.keyCard}>
          <KeyRow label="Teams" value={`${data.social.teamsTotal} · ${data.social.teamMembersTotal} members`} />
          <KeyRow label="Rooms" value={data.social.roomsTotal} />
          <KeyRow label="Chat messages" value={data.social.chatMessagesTotal} />
          <KeyRow label="Chat mutes" value={data.social.chatMutesTotal} />
          <KeyRow
            label="Reports"
            value={`${data.social.reportsTotal} chains · ${data.social.messageReportsTotal} chat`}
          />
          <KeyRow label="Daily strokes" value={data.social.dailyStrokesTotal} />
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Top pages</SectionTitle>
        <Card style={styles.listCard}>
          {data.visits.topPages.length === 0 ? (
            <EmptyState icon="document-outline" title="No page data yet" />
          ) : (
            <Bars items={data.visits.topPages.map((p) => ({ label: p.path, value: p.views }))} />
          )}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Top referrers</SectionTitle>
        <Card style={styles.listCard}>
          {data.visits.topReferrers.length === 0 ? (
            <EmptyState icon="link-outline" title="No referrer data yet" />
          ) : (
            <Bars items={data.visits.topReferrers.map((r) => ({ label: r.host, value: r.views }))} />
          )}
        </Card>
      </View>

      <Text style={styles.updated}>
        Updated {new Date(data.generatedAt).toLocaleTimeString()} · refreshes every 30s
      </Text>
    </>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 120 },
  rangeRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  rangePill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  rangePillActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  rangeText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  rangeTextActive: { color: colors.text },
  statsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCol: { flex: 1 },
  statSkeleton: { flex: 1, height: 120, borderRadius: radius.md },
  section: { marginTop: spacing.lg },
  errorCard: { padding: spacing.lg },
  chartCard: { padding: spacing.lg, paddingTop: spacing.xl },
  chartSkeleton: { height: 180, borderRadius: 8 },
  axisText: { color: colors.textMuted, fontSize: 10 },
  keyCard: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  keyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  keyLabel: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  keyValue: { color: colors.text, fontSize: 13, fontWeight: '700' },
  listCard: { padding: spacing.lg, marginTop: spacing.sm },
  barRow: { paddingVertical: spacing.md },
  barDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  barLabel: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  barValue: { color: colors.text, fontSize: 13, fontWeight: '700' },
  barTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.surfaceStrong,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.accent,
  },
  footnote: { color: colors.textMuted, fontSize: 11, marginTop: spacing.sm },
  updated: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: spacing.lg },
});
