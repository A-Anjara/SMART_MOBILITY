import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StatusBar,
  Linking,
  Alert,
  StyleSheet,
  useWindowDimensions,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter } from "expo-router";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Camera, ArrowLeft } from "lucide-react-native";
import { parseVehicleCode } from "../utils/parseVehicleCode";
import { verifyVehicle } from "../services/vehicleApi";

import "../global.css";

const CORNER_CLASSES = {
  tl: "top-0 left-0 border-t-4 border-l-4 rounded-tl-3xl",
  tr: "top-0 right-0 border-t-4 border-r-4 rounded-tr-3xl",
  bl: "bottom-0 left-0 border-b-4 border-l-4 rounded-bl-3xl",
  br: "bottom-0 right-0 border-b-4 border-r-4 rounded-br-3xl",
};

function Corner({ position }) {
  return (
    <View
      className={`absolute w-11 h-11 border-brand ${CORNER_CLASSES[position]}`}
    />
  );
}

function BackButton({ onPress, lightSurface = true }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Retour"
      hitSlop={12}
      className={`mt-3 w-11 h-11 rounded-full items-center justify-center active:opacity-75 ${
        lightSurface ? "bg-white" : "bg-white/95"
      }`}
    >
      <ArrowLeft size={22} color="#30343B" />
    </Pressable>
  );
}

export default function CameraScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const frameSize = Math.min(width * 0.68, 290);

  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const resetScan = () => {
    setVerifying(false);
    setScanned(false);
  };

  const handleBarcodeScanned = async ({ data }) => {
    if (scanned || verifying) return;
    setScanned(true);

    const code = parseVehicleCode(data);

    if (!code) {
      Alert.alert(
        "QR code non reconnu",
        "Ce QR code ne correspond pas à un véhicule valide.",
        [{ text: "Réessayer", onPress: resetScan }],
      );
      return;
    }

        setVerifying(true);
    try {
      const result = await verifyVehicle(code);
      router.replace({
        pathname: "/result",
        params: {
          code: code.payload.num,
          scanResult: JSON.stringify(result),
        },
      });
    } catch (error) {
      Alert.alert(
        "Vérification impossible",
        error?.message || "Une erreur est survenue lors du décodage.",
        [{ text: "Réessayer", onPress: resetScan }],
      );
    } finally {
      setVerifying(false);
    }

  };

  // 1. Lecture du statut de permission
  if (!permission) {
    return (
      <View className="flex-1 bg-cream items-center justify-center">
        <ActivityIndicator size="small" color="#30343B" />
      </View>
    );
  }

  // 2. Permission non accordée : écran d'explication clair et aéré
  if (!permission.granted) {
    const canAsk = permission.canAskAgain;

    return (
      <SafeAreaView className="flex-1 bg-cream">
        <Stack.Screen options={{ headerShown: false }} />
        <StatusBar barStyle="dark-content" backgroundColor="#F8F5E9" />

        <View className="flex-1 px-6 justify-between">
          <BackButton onPress={() => router.back()} lightSurface />

          <View className="items-center px-2">
            <View className="w-24 h-24 rounded-full bg-[#FFF1B3] items-center justify-center">
              <Camera size={38} color="#806A00" />
            </View>

            <Text className="text-3xl font-extrabold text-ink text-center mt-7 tracking-tight">
              Accès à la caméra
            </Text>

            <Text className="text-base text-muted text-center mt-3 leading-6 max-w-xs">
              Utilisée uniquement pour lire le QR code du véhicule. Aucune photo
              ni vidéo n'est enregistrée.
            </Text>
          </View>

          <Pressable
            onPress={canAsk ? requestPermission : Linking.openSettings}
            accessibilityRole="button"
            accessibilityLabel={
              canAsk ? "Autoriser la caméra" : "Ouvrir les réglages"
            }
            className="bg-brand rounded-2xl py-4 px-6 mb-6 items-center justify-center active:opacity-80"
          >
            <Text className="text-[#30343B] font-extrabold text-base">
              {canAsk ? "Autoriser la caméra" : "Ouvrir les réglages"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 3. Permission accordée : viseur et repères de scan
  return (
    <View className="flex-1 bg-ink">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
      />

      <SafeAreaView className="flex-1 px-6 justify-between" pointerEvents="box-none">
        <BackButton onPress={() => router.back()} lightSurface={false} />

        <View className="items-center justify-center" pointerEvents="none">
          <View
            style={{ width: frameSize, height: frameSize }}
            className="rounded-3xl bg-black/15"
          >
            <Corner position="tl" />
            <Corner position="tr" />
            <Corner position="bl" />
            <Corner position="br" />
          </View>
        </View>

        <View className="items-center mb-8" pointerEvents="none">
          <View className="bg-ink/85 border border-white/15 rounded-full px-5 py-2.5">
            <Text className="text-sm font-semibold text-white text-center">
              Placez le QR code dans le cadre
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {verifying && (
        <View className="absolute inset-0 bg-black/60 items-center justify-center px-6">
          <View className="bg-white rounded-2xl px-6 py-5 items-center">
            <ActivityIndicator size="large" color="#30343B" />
            <Text className="text-sm font-bold text-ink mt-3">
              Vérification du véhicule...
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}