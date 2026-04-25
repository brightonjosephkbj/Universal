import { ScrollView, TextInput, Pressable, Text, View, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import * as Haptics from "expo-haptics";

const PLATFORMS = [
  { id: "youtube", name: "YouTube", icon: "▶️" },
  { id: "tiktok", name: "TikTok", icon: "🎵" },
  { id: "instagram", name: "Instagram", icon: "📷" },
  { id: "soundcloud", name: "SoundCloud", icon: "☁️" },
  { id: "spotify", name: "Spotify", icon: "🎧" },
  { id: "twitter", name: "Twitter", icon: "𝕏" },
];

const FORMATS = [
  { id: "mp4", name: "MP4 (Video)" },
  { id: "mp3", name: "MP3 (Audio)" },
  { id: "mkv", name: "MKV (Video)" },
  { id: "aac", name: "AAC (Audio)" },
  { id: "flac", name: "FLAC (Lossless)" },
];

const QUALITIES = [
  { id: "144p", name: "144p (Low)" },
  { id: "360p", name: "360p" },
  { id: "720p", name: "720p (HD)" },
  { id: "1080p", name: "1080p (Full HD)" },
  { id: "2160p", name: "2160p (4K)" },
  { id: "64kbps", name: "64 kbps (Low)" },
  { id: "128kbps", name: "128 kbps" },
  { id: "192kbps", name: "192 kbps" },
  { id: "320kbps", name: "320 kbps (High)" },
];

export default function SearchScreen() {
  const colors = useColors();
  const [url, setUrl] = useState("");
  const [selectedPlatform, setSelectedPlatform] = useState("youtube");
  const [selectedFormat, setSelectedFormat] = useState("mp4");
  const [selectedQuality, setSelectedQuality] = useState("720p");
  const [isLoading, setIsLoading] = useState(false);

  // Create download mutation
  const createDownloadMutation = trpc.downloads.create.useMutation({
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setUrl("");
      // Show success message
    },
    onError: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const handleAddDownload = async () => {
    if (!url.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setIsLoading(true);
    try {
      await createDownloadMutation.mutateAsync({
        url: url.trim(),
        title: `Download from ${selectedPlatform}`,
        platform: selectedPlatform,
        format: selectedFormat,
        quality: selectedQuality,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text
            className="text-3xl font-bold text-foreground"
            style={{ color: colors.foreground }}
          >
            Add Download
          </Text>
          <Text
            className="text-sm text-muted mt-1"
            style={{ color: colors.muted }}
          >
            Enter URL and select options
          </Text>
        </View>

        {/* URL Input */}
        <View className="mb-6">
          <Text
            className="text-sm font-semibold text-foreground mb-2"
            style={{ color: colors.foreground }}
          >
            URL
          </Text>
          <TextInput
            placeholder="Paste URL here..."
            value={url}
            onChangeText={setUrl}
            placeholderTextColor={colors.muted}
            style={{
              backgroundColor: colors.surface,
              color: colors.foreground,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 10,
              fontSize: 14,
            }}
          />
        </View>

        {/* Platform Selection */}
        <View className="mb-6">
          <Text
            className="text-sm font-semibold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            Platform
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {PLATFORMS.map((platform) => (
              <Pressable
                key={platform.id}
                onPress={() => {
                  setSelectedPlatform(platform.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={({ pressed }) => [
                  {
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderWidth: 2,
                    borderColor:
                      selectedPlatform === platform.id
                        ? colors.primary
                        : colors.border,
                    backgroundColor:
                      selectedPlatform === platform.id
                        ? colors.primary
                        : colors.surface,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selectedPlatform === platform.id
                      ? "text-white"
                      : "text-foreground"
                  }`}
                  style={{
                    color:
                      selectedPlatform === platform.id
                        ? "white"
                        : colors.foreground,
                  }}
                >
                  {platform.icon} {platform.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Format Selection */}
        <View className="mb-6">
          <Text
            className="text-sm font-semibold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            Format
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {FORMATS.map((format) => (
              <Pressable
                key={format.id}
                onPress={() => {
                  setSelectedFormat(format.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={({ pressed }) => [
                  {
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderWidth: 2,
                    borderColor:
                      selectedFormat === format.id
                        ? colors.primary
                        : colors.border,
                    backgroundColor:
                      selectedFormat === format.id
                        ? colors.primary
                        : colors.surface,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selectedFormat === format.id
                      ? "text-white"
                      : "text-foreground"
                  }`}
                  style={{
                    color:
                      selectedFormat === format.id
                        ? "white"
                        : colors.foreground,
                  }}
                >
                  {format.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Quality Selection */}
        <View className="mb-6">
          <Text
            className="text-sm font-semibold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            Quality
          </Text>
          <View className="flex-row flex-wrap gap-2">
            {QUALITIES.map((quality) => (
              <Pressable
                key={quality.id}
                onPress={() => {
                  setSelectedQuality(quality.id);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={({ pressed }) => [
                  {
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 6,
                    borderWidth: 2,
                    borderColor:
                      selectedQuality === quality.id
                        ? colors.primary
                        : colors.border,
                    backgroundColor:
                      selectedQuality === quality.id
                        ? colors.primary
                        : colors.surface,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  className={`text-sm font-semibold ${
                    selectedQuality === quality.id
                      ? "text-white"
                      : "text-foreground"
                  }`}
                  style={{
                    color:
                      selectedQuality === quality.id
                        ? "white"
                        : colors.foreground,
                  }}
                >
                  {quality.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Add Download Button */}
        <Pressable
          onPress={handleAddDownload}
          disabled={isLoading || !url.trim()}
          style={({ pressed }) => [
            {
              paddingVertical: 14,
              paddingHorizontal: 16,
              borderRadius: 8,
              backgroundColor: isLoading || !url.trim() ? colors.muted : colors.primary,
              opacity: pressed ? 0.8 : 1,
              marginBottom: 20,
            },
          ]}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-base">
              Add to Queue
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
