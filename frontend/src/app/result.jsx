import { View, Text, Pressable, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { ScanQrCode, BadgeCheck } from "lucide-react-native";

import "../global.css";

export default function ResultScreen() {
  const router = useRouter();
  const { code, vehicle: vehicleParam } = useLocalSearchParams();
  let vehicle = null;

  try {
    if (vehicleParam) vehicle = JSON.parse(String(vehicleParam));
  } catch {
    vehicle = null;
  }

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5E9" />

      <View className="flex-1 px-5">
        <View className="flex-1 items-center justify-center">
          <View className="w-24 h-24 rounded-full bg-[#FFF1B3] items-center justify-center">
            <BadgeCheck size={40} color="#806A00" />
          </View>
          <Text className="text-3xl font-extrabold text-ink text-center mt-6">
            QR code lu
          </Text>
          <Text className="text-base text-muted text-center mt-2">
            Code du véhicule
          </Text>
          <View className="bg-white rounded-2xl px-6 py-4 mt-3 w-full max-w-sm">
            {vehicle ? (
              <>
                <Text className="text-xl font-extrabold text-ink text-center">
                  {vehicle.proprietaire}
                </Text>
                <Text className="text-base font-bold text-muted text-center mt-1">
                  {vehicle.matricule}
                </Text>
              </>
            ) : (
              <Text className="text-xl font-extrabold text-ink text-center">
                {code}
              </Text>
            )}
          </View>
        </View>

        <Pressable
          onPress={() => router.replace("/camera")}
          accessibilityRole="button"
          accessibilityLabel="Scanner un autre véhicule"
          className="bg-brand rounded-2xl py-5 px-6 flex-row items-center justify-center active:opacity-80"
        >
          <ScanQrCode size={23} color="#30343B" />
          <Text className="text-[#30343B] font-extrabold text-base ml-3">
            Scanner un autre véhicule
          </Text>
        </Pressable>

        <Pressable
          onPress={() => router.replace("/")}
          accessibilityRole="button"
          accessibilityLabel="Retour à l'accueil"
          className="items-center justify-center py-4 mb-2 active:opacity-60"
        >
          <Text className="text-sm font-bold text-muted">
            Retour à l'accueil
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
