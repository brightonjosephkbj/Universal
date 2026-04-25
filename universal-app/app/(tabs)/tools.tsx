import { ScrollView, Pressable, Text, View } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";
import * as Haptics from "expo-haptics";

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

const TOOLS: Tool[] = [
  {
    id: "video-to-audio",
    name: "Video to Audio",
    description: "Extract audio from video files",
    icon: "🎬→🎵",
    color: "#FF6B6B",
  },
  {
    id: "trim",
    name: "Trim/Clip",
    description: "Cut and trim video or audio",
    icon: "✂️",
    color: "#4ECDC4",
  },
  {
    id: "merge",
    name: "Merge Files",
    description: "Combine multiple files",
    icon: "🔗",
    color: "#45B7D1",
  },
  {
    id: "background-removal",
    name: "Background Removal",
    description: "Remove background from videos",
    icon: "🎨",
    color: "#FFA07A",
  },
  {
    id: "format-convert",
    name: "Format Conversion",
    description: "Convert between formats",
    icon: "🔄",
    color: "#98D8C8",
  },
  {
    id: "compress",
    name: "Compress",
    description: "Reduce file size",
    icon: "📦",
    color: "#F7DC6F",
  },
];

export default function ToolsScreen() {
  const colors = useColors();
  const [selectedTool, setSelectedTool] = useState<string | null>(null);

  const handleSelectTool = (toolId: string) => {
    setSelectedTool(toolId);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
            Tools
          </Text>
          <Text
            className="text-sm text-muted mt-1"
            style={{ color: colors.muted }}
          >
            Convert and edit your media
          </Text>
        </View>

        {/* Tools Grid */}
        <View className="gap-3 mb-6">
          {TOOLS.map((tool) => (
            <Pressable
              key={tool.id}
              onPress={() => handleSelectTool(tool.id)}
              style={({ pressed }) => [
                {
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <View
                className="bg-surface rounded-lg p-4 border-2"
                style={{
                  borderColor:
                    selectedTool === tool.id ? colors.primary : colors.border,
                  backgroundColor:
                    selectedTool === tool.id
                      ? colors.primary + "15"
                      : colors.surface,
                }}
              >
                <View className="flex-row items-center gap-3">
                  {/* Icon */}
                  <View
                    className="w-12 h-12 rounded-lg justify-center items-center"
                    style={{ backgroundColor: tool.color + "30" }}
                  >
                    <Text className="text-2xl">{tool.icon}</Text>
                  </View>

                  {/* Content */}
                  <View className="flex-1">
                    <Text
                      className="text-base font-semibold text-foreground"
                      style={{ color: colors.foreground }}
                    >
                      {tool.name}
                    </Text>
                    <Text
                      className="text-sm text-muted mt-1"
                      style={{ color: colors.muted }}
                    >
                      {tool.description}
                    </Text>
                  </View>

                  {/* Arrow */}
                  <Text className="text-xl">→</Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Tool Details */}
        {selectedTool && (
          <View
            className="bg-surface rounded-lg p-4 border border-border mb-6"
            style={{ borderColor: colors.border }}
          >
            <Text
              className="text-lg font-bold text-foreground mb-3"
              style={{ color: colors.foreground }}
            >
              {TOOLS.find((t) => t.id === selectedTool)?.name}
            </Text>

            <Text
              className="text-sm text-muted mb-4"
              style={{ color: colors.muted }}
            >
              {TOOLS.find((t) => t.id === selectedTool)?.description}
            </Text>

            {/* Start Button */}
            <Pressable
              style={({ pressed }) => [
                {
                  paddingVertical: 12,
                  paddingHorizontal: 16,
                  borderRadius: 8,
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text className="text-white text-center font-semibold">
                Start {TOOLS.find((t) => t.id === selectedTool)?.name}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Tips Section */}
        <View
          className="bg-surface rounded-lg p-4 border border-border"
          style={{ borderColor: colors.border }}
        >
          <Text
            className="text-base font-bold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            💡 Tips
          </Text>
          <View className="gap-2">
            <Text
              className="text-sm text-muted"
              style={{ color: colors.muted }}
            >
              • Use Video to Audio to extract music from videos
            </Text>
            <Text
              className="text-sm text-muted"
              style={{ color: colors.muted }}
            >
              • Trim/Clip helps create short clips for social media
            </Text>
            <Text
              className="text-sm text-muted"
              style={{ color: colors.muted }}
            >
              • Format Conversion supports all popular formats
            </Text>
            <Text
              className="text-sm text-muted"
              style={{ color: colors.muted }}
            >
              • Compress reduces file size without losing quality
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
