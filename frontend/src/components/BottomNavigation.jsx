import { View, Text, Pressable } from "react-native";
import { ScanQrCode, History } from "lucide-react-native";
import { usePathname, router } from "expo-router";

const tabs = [
  {
    name: "Scanner",
    path: "/",
    icon: ScanQrCode,
  },
  {
    name: "Trajets",
    path: "/trajets",
    icon: History,
  },
];

export default function BottomNavigation() {
  const pathname = usePathname();

  return (
    <View className="flex-row bg-white border-t border-gray-100 px-5 py-4">

      {tabs.map((tab, index) => {
        const Icon = tab.icon;
        const active =
          index === 1
            ? pathname === "/"
            : pathname === tab.path && index === 2;

        return (
          <Pressable
            key={tab.name}
            onPress={() => router.push(tab.path)}
            className="flex-1 items-center gap-1"
          >
            <Icon
              size={23}
              color={active ? "#30343B" : "#999999"}
              strokeWidth={active ? 2.5 : 1.8}
            />

            <Text
              className={`text-xs ${
                active
                  ? "font-bold text-[#30343B]"
                  : "text-gray-400"
              }`}
            >
              {tab.name}
            </Text>
          </Pressable>
        );
      })}

    </View>
  );
}