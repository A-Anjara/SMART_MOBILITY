import { View, Text, Pressable, StatusBar, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import {
  ScanQrCode,
  BadgeCheck,
  AlertTriangle,
  ShieldAlert,
} from "lucide-react-native";

import "../global.css";

export default function ResultScreen() {
  const router = useRouter();
  const { code, scanResult: scanResultParam } = useLocalSearchParams();

  let scanResult = null;
  try {
    if (scanResultParam) scanResult = JSON.parse(String(scanResultParam));
  } catch {
    scanResult = null;
  }

  const authentic = scanResult?.authentic ?? false;
  const expired = scanResult?.expired ?? true;
  const errors = scanResult?.errors ?? [];
  const vehicle = scanResult?.vehicle ?? null;
  const docs = vehicle?.docs ?? {};

  // 3 états visuels : Falsifié (Rouge foncé), Expiré (Rouge corail), En règle (Vert)
  const isFalsified = !authentic;
  const isValid = authentic && !expired;

  const badgeBg = isFalsified
    ? "bg-red-100"
    : isValid
    ? "bg-emerald-100"
    : "bg-rose-100";

  const statusTitle = isFalsified
    ? "QR CODE INVALIDE"
    : isValid
    ? "VÉHICULE EN RÈGLE"
    : "DOSSIER EXPIRÉ";

  const statusColor = isFalsified
    ? "text-red-700"
    : isValid
    ? "text-emerald-700"
    : "text-rose-600";

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="dark-content" backgroundColor="#F8F5E9" />

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "space-between" }}
        className="px-5 py-4"
      >
        <View className="items-center mt-2">
          {/* Icône de statut */}
          <View
            className={`w-20 h-20 rounded-full ${badgeBg} items-center justify-center`}
          >
            {isFalsified ? (
              <ShieldAlert size={38} color="#B91C1C" />
            ) : isValid ? (
              <BadgeCheck size={38} color="#047857" />
            ) : (
              <AlertTriangle size={38} color="#E11D48" />
            )}
          </View>

          <Text
            className={`text-2xl font-extrabold text-center mt-4 ${statusColor}`}
          >
            {statusTitle}
          </Text>

          <Text className="text-xs font-semibold text-muted text-center mt-1">
            {authentic
              ? "Signature Ed25519 authentifiée hors-ligne"
              : "Échec de la vérification cryptographique"}
          </Text>

          {/* Encadré d'alertes si EXPIRE ou FALSIFIÉ */}
          {errors.length > 0 && (
            <View className="bg-rose-50 border border-rose-300 rounded-2xl p-4 mt-4 w-full max-w-sm">
              <Text className="text-xs font-extrabold uppercase text-rose-800 mb-1.5">
                Motifs de blocage ({errors.length})
              </Text>
              {errors.map((err, idx) => (
                <Text
                  key={idx}
                  className="text-xs font-semibold text-rose-700 mt-1"
                >
                  • {err}
                </Text>
              ))}
            </View>
          )}

          {/* Fiche véhicule & conducteur décodée depuis le QR */}
          {vehicle ? (
            <View className="bg-white rounded-2xl p-5 mt-4 w-full max-w-sm border border-gray-100">
              <View className="flex-row items-center justify-between border-b border-gray-100 pb-3">
                <View>
                  <Text className="text-[11px] font-bold uppercase text-muted">
                    Numéro Municipal
                  </Text>
                  <Text className="text-xl font-extrabold text-ink">
                    {vehicle.num}
                  </Text>
                </View>
                <View className="bg-brand px-3 py-1 rounded-full">
                  <Text className="text-xs font-extrabold text-ink">
                    {vehicle.cat === "TUK_TUK" ? "Tuk-Tuk / Bajaj" : "Cyclo-pousse"}
                  </Text>
                </View>
              </View>

              <View className="mt-3 space-y-2">
                <View className="flex-row justify-between py-1">
                  <Text className="text-xs text-muted">Conducteur</Text>
                  <Text className="text-xs font-extrabold text-ink">
                    {vehicle.nom?.toUpperCase()} {vehicle.prenom}
                  </Text>
                </View>

                <View className="flex-row justify-between py-1">
                  <Text className="text-xs text-muted">N° CIN</Text>
                  <Text className="text-xs font-bold text-ink">{vehicle.cin}</Text>
                </View>

                {vehicle.plaque ? (
                  <View className="flex-row justify-between py-1">
                    <Text className="text-xs text-muted">Immatriculation</Text>
                    <Text className="text-xs font-bold text-ink">
                      {vehicle.plaque}
                    </Text>
                  </View>
                ) : null}

                <View className="flex-row justify-between py-1">
                  <Text className="text-xs text-muted">Validité globale</Text>
                  <Text
                    className={`text-xs font-extrabold ${
                      isValid ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {vehicle.exp || "Non définie"}
                  </Text>
                </View>

                {/* Détails des dates par catégorie */}
                {vehicle.cat === "TUK_TUK" ? (
                  <View className="mt-2 pt-2 border-t border-gray-100">
                    <Text className="text-[11px] font-bold text-muted mb-1">
                      Échéances documents :
                    </Text>
                    <Text className="text-xs text-ink">
                      • Licence : {docs.lic || "—"}
                    </Text>
                    <Text className="text-xs text-ink">
                      • Assurance : {docs.ass || "—"}
                    </Text>
                    <Text className="text-xs text-ink">
                      • Visite technique : {docs.vt || "—"}
                    </Text>
                    <Text className="text-xs text-ink">
                      • Patente : {docs.pat || "—"}
                    </Text>
                  </View>
                ) : (
                  <View className="mt-2 pt-2 border-t border-gray-100">
                    <Text className="text-[11px] font-bold text-muted mb-1">
                      Échéances documents :
                    </Text>
                    <Text className="text-xs text-ink">
                      • Vignette communale : {docs.vig || "—"}
                    </Text>
                    <Text className="text-xs text-ink">
                      • Visite communale : {docs.vc || "—"}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          ) : (
            <View className="bg-white rounded-2xl px-6 py-4 mt-3 w-full max-w-sm">
              <Text className="text-xl font-extrabold text-ink text-center">
                {code}
              </Text>
            </View>
          )}
        </View>

        <View className="mt-6">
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
            className="items-center justify-center py-4 mb-1 active:opacity-60"
          >
            <Text className="text-sm font-bold text-muted">
              Retour à l'accueil
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
