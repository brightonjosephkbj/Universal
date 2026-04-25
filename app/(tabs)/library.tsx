import { FlatList, Pressable, Text, View, ActivityIndicator, Image } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";

interface LibraryItem {
  id: number;
  title: string;
  type: "video" | "audio" | "podcast" | "image";
  source?: string;
  format: string;
  duration?: number;
  thumbnail?: string;
  artist?: string;
  album?: string;
}

const FILTER_OPTIONS = [
  { id: "all", name: "All", type: undefined },
  { id: "video", name: "Videos", type: "video" },
  { id: "audio", name: "Audio", type: "audio" },
  { id: "podcast", name: "Podcasts", type: "podcast" },
  { id: "image", name: "Images", type: "image" },
];

export default function LibraryScreen() {
  const colors = useColors();
  const [libraryItems, setLibraryItems] = useState<LibraryItem[]>([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isGridView, setIsGridView] = useState(true);

  // Fetch library items
  const { data: items, isLoading, refetch } = trpc.library.list.useQuery({
    type: selectedFilter === "all" ? undefined : (selectedFilter as any),
  });

  useEffect(() => {
    if (items) {
      setLibraryItems(items as LibraryItem[]);
    }
  }, [items]);

  const handleFilterChange = (filterId: string) => {
    setSelectedFilter(filterId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const renderGridItem = ({ item }: { item: LibraryItem }) => (
    <Pressable
      style={({ pressed }) => [
        {
          flex: 1,
          margin: 4,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        className="bg-surface rounded-lg overflow-hidden border border-border"
        style={{ borderColor: colors.border }}
      >
        {/* Thumbnail */}
        <View
          className="w-full aspect-square bg-border justify-center items-center"
          style={{ backgroundColor: colors.border }}
        >
          {item.thumbnail ? (
            <Image
              source={{ uri: item.thumbnail }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <Text
              className="text-4xl"
              style={{
                color:
                  item.type === "video"
                    ? "▶️"
                    : item.type === "audio"
                      ? "🎵"
                      : item.type === "podcast"
                        ? "🎙️"
                        : "📷",
              }}
            >
              {item.type === "video"
                ? "▶️"
                : item.type === "audio"
                  ? "🎵"
                  : item.type === "podcast"
                    ? "🎙️"
                    : "📷"}
            </Text>
          )}
        </View>

        {/* Info */}
        <View className="p-2">
          <Text
            className="text-xs font-semibold text-foreground"
            style={{ color: colors.foreground }}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          {item.artist && (
            <Text
              className="text-xs text-muted mt-1"
              style={{ color: colors.muted }}
              numberOfLines={1}
            >
              {item.artist}
            </Text>
          )}
          {item.duration && (
            <Text
              className="text-xs text-muted"
              style={{ color: colors.muted }}
            >
              {formatDuration(item.duration)}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );

  const renderListItem = ({ item }: { item: LibraryItem }) => (
    <Pressable
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <View
        className="bg-surface rounded-lg p-3 mb-3 flex-row items-center border border-border"
        style={{ borderColor: colors.border }}
      >
        {/* Thumbnail */}
        <View
          className="w-12 h-12 bg-border rounded-lg justify-center items-center mr-3"
          style={{ backgroundColor: colors.border }}
        >
          {item.thumbnail ? (
            <Image
              source={{ uri: item.thumbnail }}
              className="w-full h-full rounded-lg"
              resizeMode="cover"
            />
          ) : (
            <Text className="text-xl">
              {item.type === "video"
                ? "▶️"
                : item.type === "audio"
                  ? "🎵"
                  : item.type === "podcast"
                    ? "🎙️"
                    : "📷"}
            </Text>
          )}
        </View>

        {/* Info */}
        <View className="flex-1">
          <Text
            className="text-sm font-semibold text-foreground"
            style={{ color: colors.foreground }}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <View className="flex-row gap-2 mt-1">
            <Text
              className="text-xs text-muted"
              style={{ color: colors.muted }}
            >
              {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
            </Text>
            {item.artist && (
              <Text
                className="text-xs text-muted"
                style={{ color: colors.muted }}
              >
                • {item.artist}
              </Text>
            )}
            {item.duration && (
              <Text
                className="text-xs text-muted"
                style={{ color: colors.muted }}
              >
                • {formatDuration(item.duration)}
              </Text>
            )}
          </View>
        </View>

        {/* Play Icon */}
        <Text className="text-xl ml-2">▶️</Text>
      </View>
    </Pressable>
  );

  return (
    <ScreenContainer className="p-4">
      {/* Header */}
      <View className="mb-4 flex-row justify-between items-center">
        <View>
          <Text
            className="text-3xl font-bold text-foreground"
            style={{ color: colors.foreground }}
          >
            Library
          </Text>
        </View>
        <Pressable
          onPress={() => {
            setIsGridView(!isGridView);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          style={({ pressed }) => [
            {
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Text className="text-xl">{isGridView ? "☰" : "⊞"}</Text>
        </Pressable>
      </View>

      {/* Filter Tabs */}
      <View className="mb-4 flex-row gap-2 overflow-x-auto">
        {FILTER_OPTIONS.map((filter) => (
          <Pressable
            key={filter.id}
            onPress={() => handleFilterChange(filter.id)}
            style={({ pressed }) => [
              {
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 6,
                borderWidth: 1,
                borderColor:
                  selectedFilter === filter.id ? colors.primary : colors.border,
                backgroundColor:
                  selectedFilter === filter.id ? colors.primary : colors.surface,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text
              className={`text-sm font-semibold ${
                selectedFilter === filter.id ? "text-white" : "text-foreground"
              }`}
              style={{
                color:
                  selectedFilter === filter.id ? "white" : colors.foreground,
              }}
            >
              {filter.name}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Library Items */}
      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : libraryItems.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Text
            className="text-lg text-muted text-center"
            style={{ color: colors.muted }}
          >
            No items in library
          </Text>
          <Text
            className="text-sm text-muted text-center mt-2"
            style={{ color: colors.muted }}
          >
            Download media to see it here
          </Text>
        </View>
      ) : isGridView ? (
        <FlatList
          data={libraryItems}
          renderItem={renderGridItem}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          scrollEnabled={true}
        />
      ) : (
        <FlatList
          data={libraryItems}
          renderItem={renderListItem}
          keyExtractor={(item) => item.id.toString()}
          scrollEnabled={true}
        />
      )}
    </ScreenContainer>
  );
}
