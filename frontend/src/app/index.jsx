import { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  StatusBar,
  Animated,
  Easing,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  ScanQrCode,
  ArrowRight,
  ShieldCheck,
  HelpCircle,
  Keyboard,
  BadgeCheck,
} from "lucide-react-native";

import BottomNavigation from "../components/BottomNavigation";
import "../global.css";
import { useRouter } from "expo-router"; 


const tukTuk = require("../../assets/images/tuk-tuk.png");
const cycloPousse = require("../../assets/images/cyclo-pousse.png");

const STEPS = [
  { icon: ScanQrCode, title: "Scannez", desc: "Le QR code du véhicule" },
  { icon: ShieldCheck, title: "Vérifiez", desc: "Identité et assurance" },
  { icon: BadgeCheck, title: "Roulez", desc: "En toute confiance" },
];

const softShadow = {
  elevation: 3,
  shadowColor: "#000",
  shadowOpacity: 0.06,
  shadowRadius: 10,
  shadowOffset: { width: 0, height: 3 },
};

function useFloat(delay = 0, distance = 5) {
  const y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, {
          toValue: -distance,
          duration: 2000,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(y, {
          toValue: 0,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [y, delay, distance]);
  return y;
}

export default function ScannerScreen() {
  const router = useRouter();

  const { width, height } = useWindowDimensions();
  // Illustration plus grande, tout en restant adaptée aux petits écrans
  const size = Math.min(width * 0.92, height * 0.4, 380);

  const floatA = useFloat(0);
  const floatB = useFloat(700);

  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(scale, { toValue: 0.97, useNativeDriver: true }).start();
  const pressOut = () =>
    Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();

  const handleScan = () => {
    router.push("camera");
  };
  const handleManual = () => {
    // TODO: navigation.navigate("ManualCode")
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5E9" />

      <View className="flex-1 px-5">
        {/* En-tête */}
        <View className="mt-4 flex-row items-center justify-between">
          <View>
            <Text className="text-2xl font-extrabold text-ink">Transport</Text>
            <Text className="text-sm text-muted mt-0.5">
              Vérification de véhicule
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Aide"
            hitSlop={10}
            className="w-11 h-11 rounded-full bg-white items-center justify-center active:opacity-70"
            style={softShadow}
          >
            <HelpCircle size={22} color="#30343B" />
          </Pressable>
        </View>

        {/* Illustration */}
        <View className="flex-1 items-center justify-center">
          <View
            style={{ width: size, height: size }}
            className="items-center justify-center"
          >
            <View
              className="absolute rounded-full"
              style={{ width: size, height: size, backgroundColor: "#FFF8D6" }}
            />
            <View
              className="absolute rounded-full"
              style={{
                width: size * 0.84,
                height: size * 0.84,
                backgroundColor: "#FFF1B3",
              }}
            />

            <Animated.Image
              source={cycloPousse}
              resizeMode="contain"
              style={{
                position: "absolute",
                width: size * 0.68,
                height: size * 0.68,
                top: size * 0.02,
                right: -size * 0.02,
                transform: [{ translateY: floatB }],
              }}
            />
            <Animated.Image
              source={tukTuk}
              resizeMode="contain"
              style={{
                position: "absolute",
                width: size * 0.76,
                height: size * 0.76,
                bottom: size * 0.0,
                left: -size * 0.02,
                transform: [{ translateY: floatA }],
              }}
            />

            {/* Badge de confiance */}
            <View
              className="absolute flex-row items-center bg-white rounded-full px-3 py-2"
              style={{ top: size * 0.06, left: size * 0.04, ...softShadow }}
            >
              <ShieldCheck size={16} color="#2E9E5B" />
              <Text className="ml-1.5 text-xs font-bold text-ink">
                Tuc tuc - Pousse
              </Text>
            </View>
          </View>
        </View>

        {/* Titre */}
        <View className="items-center mb-5">
          <Text className="text-3xl font-extrabold text-ink text-center">
            Vérifiez via code QR
          </Text>
          <Text className="text-base text-muted text-center mt-2 leading-6 px-4">
            Scannez le QR code pour confirmer qu'il est en règle, assuré, et sécurisé, en quelques
            secondes.
          </Text>
        </View>

        {/* Carte des étapes */}
        <View
          className="bg-white rounded-3xl flex-row py-4 mb-5"
          style={softShadow}
        >
          {STEPS.map(({ icon: Icon, title, desc }, i) => (
            <View
              key={title}
              className={`flex-1 items-center px-2 ${
                i < STEPS.length - 1 ? "border-r border-[#F0EBD2]" : ""
              }`}
            >
              <View className="w-10 h-10 rounded-full bg-[#FFF1B3] items-center justify-center">
                <Icon size={19} color="#806A00" />
              </View>
              <Text className="text-sm font-bold text-ink mt-2">{title}</Text>
              <Text className="text-[11px] text-muted text-center mt-0.5 leading-4">
                {desc}
              </Text>
            </View>
          ))}
        </View>

        {/* Actions */}
        <Animated.View style={{ transform: [{ scale }] }}>
          <Pressable
            onPress={handleScan}
            onPressIn={pressIn}
            onPressOut={pressOut}
            accessibilityRole="button"
            accessibilityLabel="Scanner un QR code"
            className="bg-brand rounded-2xl py-5 px-6 flex-row items-center justify-center"
            style={{
              elevation: 6,
              shadowColor: "#E0B800",
              shadowOpacity: 0.4,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 6 },
            }}
          >
            <ScanQrCode size={23} color="#30343B" />
            <Text className="text-[#30343B] font-extrabold text-base ml-3">
              Scanner un QR code
            </Text>
            <ArrowRight size={20} color="#30343B" style={{ marginLeft: 10 }} />
          </Pressable>
        </Animated.View>

        <Pressable
          onPress={handleManual}
          accessibilityRole="button"
          accessibilityLabel="Saisir le code manuellement"
          className="flex-row items-center justify-center py-4 mb-2 active:opacity-60"
        >
        </Pressable>
      </View>

      <BottomNavigation />
    </SafeAreaView>
  );
}