import { ScrollView, Pressable, Text, View, Switch, ActivityIndicator } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import { useState, useEffect } from "react";
import * as Haptics from "expo-haptics";

interface UserSettings {
  defaultFormat: string;
  defaultQuality: string;
  maxSimultaneousDownloads: number;
  theme: "light" | "dark" | "auto";
  language: string;
  notificationsEnabled: boolean;
  parentalControlsEnabled: boolean;
}

export default function SettingsScreen() {
  const colors = useColors();
  const { user, isAuthenticated, logout } = useAuth();
  const [settings, setSettings] = useState<UserSettings | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch user settings
  const { data: userSettings, isLoading: isLoadingSettings } = trpc.settings.get.useQuery();

  // Update settings mutation
  const updateSettingsMutation = trpc.settings.update.useMutation({
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    },
  });

  useEffect(() => {
    if (userSettings) {
      setSettings(userSettings as UserSettings);
    }
  }, [userSettings]);

  const handleToggleSetting = async (key: keyof UserSettings, value: any) => {
    if (!settings) return;

    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);

    await updateSettingsMutation.mutateAsync({
      [key]: value,
    });
  };

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await logout();
  };

  if (isLoadingSettings) {
    return (
      <ScreenContainer className="justify-center items-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-4">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-6">
          <Text
            className="text-3xl font-bold text-foreground"
            style={{ color: colors.foreground }}
          >
            Settings
          </Text>
        </View>

        {/* Account Section */}
        <View className="mb-6">
          <Text
            className="text-base font-bold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            Account
          </Text>

          {isAuthenticated && user ? (
            <View
              className="bg-surface rounded-lg p-4 border border-border mb-3"
              style={{ borderColor: colors.border }}
            >
              <Text
                className="text-sm text-muted"
                style={{ color: colors.muted }}
              >
                Logged in as
              </Text>
              <Text
                className="text-base font-semibold text-foreground mt-1"
                style={{ color: colors.foreground }}
              >
                {user.name || user.email || "User"}
              </Text>
              <Pressable
                onPress={handleLogout}
                style={({ pressed }) => [
                  {
                    marginTop: 12,
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 6,
                    backgroundColor: colors.error,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text className="text-white text-center font-semibold text-sm">
                  Logout
                </Text>
              </Pressable>
            </View>
          ) : (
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
                Login
              </Text>
            </Pressable>
          )}
        </View>

        {/* Download Settings */}
        <View className="mb-6">
          <Text
            className="text-base font-bold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            Download Settings
          </Text>

          {/* Default Format */}
          <View
            className="bg-surface rounded-lg p-4 border border-border mb-3"
            style={{ borderColor: colors.border }}
          >
            <View className="flex-row justify-between items-center">
              <View>
                <Text
                  className="text-sm font-semibold text-foreground"
                  style={{ color: colors.foreground }}
                >
                  Default Format
                </Text>
                <Text
                  className="text-xs text-muted mt-1"
                  style={{ color: colors.muted }}
                >
                  {settings?.defaultFormat || "MP4"}
                </Text>
              </View>
              <Text className="text-lg">▶️</Text>
            </View>
          </View>

          {/* Default Quality */}
          <View
            className="bg-surface rounded-lg p-4 border border-border mb-3"
            style={{ borderColor: colors.border }}
          >
            <View className="flex-row justify-between items-center">
              <View>
                <Text
                  className="text-sm font-semibold text-foreground"
                  style={{ color: colors.foreground }}
                >
                  Default Quality
                </Text>
                <Text
                  className="text-xs text-muted mt-1"
                  style={{ color: colors.muted }}
                >
                  {settings?.defaultQuality || "720p"}
                </Text>
              </View>
              <Text className="text-lg">⚙️</Text>
            </View>
          </View>

          {/* Max Simultaneous Downloads */}
          <View
            className="bg-surface rounded-lg p-4 border border-border"
            style={{ borderColor: colors.border }}
          >
            <View className="flex-row justify-between items-center">
              <View>
                <Text
                  className="text-sm font-semibold text-foreground"
                  style={{ color: colors.foreground }}
                >
                  Max Simultaneous
                </Text>
                <Text
                  className="text-xs text-muted mt-1"
                  style={{ color: colors.muted }}
                >
                  {settings?.maxSimultaneousDownloads || 3} downloads
                </Text>
              </View>
              <Text className="text-lg">📥</Text>
            </View>
          </View>
        </View>

        {/* App Settings */}
        <View className="mb-6">
          <Text
            className="text-base font-bold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            App Settings
          </Text>

          {/* Theme */}
          <View
            className="bg-surface rounded-lg p-4 border border-border mb-3 flex-row justify-between items-center"
            style={{ borderColor: colors.border }}
          >
            <View>
              <Text
                className="text-sm font-semibold text-foreground"
                style={{ color: colors.foreground }}
              >
                Theme
              </Text>
              <Text
                className="text-xs text-muted mt-1"
                style={{ color: colors.muted }}
              >
                {settings?.theme === "auto"
                  ? "Auto"
                  : settings?.theme === "dark"
                    ? "Dark"
                    : "Light"}
              </Text>
            </View>
            <Text className="text-lg">🎨</Text>
          </View>

          {/* Notifications */}
          <View
            className="bg-surface rounded-lg p-4 border border-border mb-3 flex-row justify-between items-center"
            style={{ borderColor: colors.border }}
          >
            <View>
              <Text
                className="text-sm font-semibold text-foreground"
                style={{ color: colors.foreground }}
              >
                Notifications
              </Text>
              <Text
                className="text-xs text-muted mt-1"
                style={{ color: colors.muted }}
              >
                Get alerts on download completion
              </Text>
            </View>
            <Switch
              value={settings?.notificationsEnabled || false}
              onValueChange={(value) => {
                handleToggleSetting("notificationsEnabled", value);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          {/* Parental Controls */}
          <View
            className="bg-surface rounded-lg p-4 border border-border flex-row justify-between items-center"
            style={{ borderColor: colors.border }}
          >
            <View>
              <Text
                className="text-sm font-semibold text-foreground"
                style={{ color: colors.foreground }}
              >
                Parental Controls
              </Text>
              <Text
                className="text-xs text-muted mt-1"
                style={{ color: colors.muted }}
              >
                Restrict explicit content
              </Text>
            </View>
            <Switch
              value={settings?.parentalControlsEnabled || false}
              onValueChange={(value) => {
                handleToggleSetting("parentalControlsEnabled", value);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>
        </View>

        {/* About Section */}
        <View className="mb-6">
          <Text
            className="text-base font-bold text-foreground mb-3"
            style={{ color: colors.foreground }}
          >
            About
          </Text>

          <View
            className="bg-surface rounded-lg p-4 border border-border"
            style={{ borderColor: colors.border }}
          >
            <View className="mb-3">
              <Text
                className="text-sm text-muted"
                style={{ color: colors.muted }}
              >
                Version
              </Text>
              <Text
                className="text-base font-semibold text-foreground mt-1"
                style={{ color: colors.foreground }}
              >
                1.0.0
              </Text>
            </View>

            <View className="mb-3">
              <Text
                className="text-sm text-muted"
                style={{ color: colors.muted }}
              >
                Universal Downloader
              </Text>
              <Text
                className="text-sm text-muted mt-1"
                style={{ color: colors.muted }}
              >
                Download media from multiple platforms with format flexibility
                and quality control.
              </Text>
            </View>

            <Pressable
              style={({ pressed }) => [
                {
                  paddingVertical: 8,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                className="text-center font-semibold text-sm"
                style={{ color: colors.primary }}
              >
                Privacy Policy
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
