import { FlatList, Pressable, Text, View, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";

interface Download {
  id: number;
  title: string;
  platform: string;
  progress: number;
  speed?: number;
  eta?: number;
  status: "pending" | "downloading" | "completed" | "failed" | "paused";
  format: string;
  quality?: string;
}

export default function DownloadsScreen() {
  const colors = useColors();
  const [downloads, setDownloads] = useState<Download[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch active downloads
  const { data: activeDownloads, isLoading, refetch } = trpc.downloads.active.useQuery();

  // Pause download mutation
  const pauseMutation = trpc.downloads.pause.useMutation({
    onSuccess: () => refetch(),
  });

  // Resume download mutation
  const resumeMutation = trpc.downloads.resume.useMutation({
    onSuccess: () => refetch(),
  });

  // Cancel download mutation
  const cancelMutation = trpc.downloads.cancel.useMutation({
    onSuccess: () => refetch(),
  });

  useEffect(() => {
    if (activeDownloads) {
      setDownloads(activeDownloads as Download[]);
    }
  }, [activeDownloads]);

  const handlePause = async (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await pauseMutation.mutateAsync({ id });
  };

  const handleResume = async (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await resumeMutation.mutateAsync({ id });
  };

  const handleCancel = async (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await cancelMutation.mutateAsync({ id });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const renderDownloadItem = ({ item }: { item: Download }) => {
    const isCompleted = item.status === "completed";
    const isFailed = item.status === "failed";
    const isPaused = item.status === "paused";

    return (
      <View
        className="bg-surface rounded-lg p-4 mb-3 border border-border"
        style={{ borderColor: colors.border }}
      >
        {/* Title and Platform */}
        <View className="flex-row justify-between items-start mb-2">
          <View className="flex-1">
            <Text
              className="text-base font-semibold text-foreground"
              style={{ color: colors.foreground }}
              numberOfLines={1}
            >
              {item.title}
            </Text>
            <Text
              className="text-xs text-muted mt-1"
              style={{ color: colors.muted }}
            >
              {item.platform} • {item.format}
              {item.quality && ` • ${item.quality}`}
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        {!isCompleted && !isFailed && (
          <>
            <View
              className="h-2 bg-border rounded-full overflow-hidden mb-2"
              style={{ backgroundColor: colors.border }}
            >
              <View
                className="h-full bg-primary rounded-full"
                style={{
                  width: `${item.progress}%`,
                  backgroundColor: colors.primary,
                }}
              />
            </View>

            {/* Progress Details */}
            <View className="flex-row justify-between items-center mb-3">
              <Text
                className="text-xs text-muted"
                style={{ color: colors.muted }}
              >
                {item.progress}%
                {item.speed && ` • ${item.speed.toFixed(1)} MB/s`}
              </Text>
              {item.eta && (
                <Text
                  className="text-xs text-muted"
                  style={{ color: colors.muted }}
                >
                  {Math.floor(item.eta / 60)}m remaining
                </Text>
              )}
            </View>
          </>
        )}

        {/* Status Badge */}
        <View className="mb-3">
          <View
            className={`inline-flex px-3 py-1 rounded-full ${
              isCompleted
                ? "bg-success"
                : isFailed
                  ? "bg-error"
                  : isPaused
                    ? "bg-warning"
                    : "bg-primary"
            }`}
            style={{
              backgroundColor: isCompleted
                ? colors.success
                : isFailed
                  ? colors.error
                  : isPaused
                    ? colors.warning
                    : colors.primary,
              alignSelf: "flex-start",
            }}
          >
            <Text className="text-xs font-semibold text-white">
              {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View className="flex-row gap-2">
          {!isCompleted && !isFailed && (
            <>
              {isPaused ? (
                <Pressable
                  onPress={() => handleResume(item.id)}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 6,
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text className="text-white text-center font-semibold text-sm">
                    Resume
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={() => handlePause(item.id)}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                      borderRadius: 6,
                      backgroundColor: colors.warning,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Text className="text-white text-center font-semibold text-sm">
                    Pause
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => handleCancel(item.id)}
                style={({ pressed }) => [
                  {
                    flex: 1,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 6,
                    backgroundColor: colors.error,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text className="text-white text-center font-semibold text-sm">
                  Cancel
                </Text>
              </Pressable>
            </>
          )}

          {isCompleted && (
            <Pressable
              style={({ pressed }) => [
                {
                  flex: 1,
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text className="text-white text-center font-semibold text-sm">
                View
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer className="p-4">
      {/* Header */}
      <View className="mb-6">
        <Text
          className="text-3xl font-bold text-foreground"
          style={{ color: colors.foreground }}
        >
          Downloads
        </Text>
        <Text
          className="text-sm text-muted mt-1"
          style={{ color: colors.muted }}
        >
          Manage your downloads
        </Text>
      </View>

      {/* Add Download Button */}
      <Pressable
        style={({ pressed }) => [
          {
            paddingVertical: 12,
            paddingHorizontal: 16,
            borderRadius: 8,
            backgroundColor: colors.primary,
            marginBottom: 16,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Text className="text-white text-center font-semibold">
          + Add Download
        </Text>
      </Pressable>

      {/* Downloads List */}
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : downloads.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text
            className="text-lg text-muted text-center"
            style={{ color: colors.muted }}
          >
            No downloads yet
          </Text>
          <Text
            className="text-sm text-muted text-center mt-2"
            style={{ color: colors.muted }}
          >
            Start by adding a new download
          </Text>
        </View>
      ) : (
        <FlatList
          data={downloads}
          renderItem={renderDownloadItem}
          keyExtractor={(item) => item.id.toString()}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          scrollEnabled={true}
        />
      )}
    </ScreenContainer>
  );
}
