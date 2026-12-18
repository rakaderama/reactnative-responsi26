import { FontAwesome5 } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import {
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
    type ColorValue,
    type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type AppTab = 'home' | 'locations' | 'map' | 'gmap' | 'add';

type IconName = ComponentProps<typeof FontAwesome5>['name'];

const ACTIVE_TAB_COLOR = '#087fa2';
const ACTIVE_TAB_BG = 'rgba(8, 127, 162, 0.12)';
const INACTIVE_TAB_COLOR = '#8a949e';
const BAR_BACKGROUND = '#ffffff';
const MAP_TAB_ICON = require('../../../assets/images/tabIcons/map-location-dot-solid.png');

const BAR_HEIGHT = 68;
const BAR_RADIUS = 24;
const BAR_MARGIN = 12;

export default function AppTabsLayout() {
    const insets = useSafeAreaInsets();

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: ACTIVE_TAB_COLOR,
                tabBarInactiveTintColor: INACTIVE_TAB_COLOR,
                tabBarHideOnKeyboard: true,
                tabBarLabel: TabLabel,
                tabBarStyle: [
                    styles.floatingBar,
                    { marginBottom: Math.max(insets.bottom, BAR_MARGIN) },
                ],
                tabBarItemStyle: styles.floatingBarItem,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Beranda',
                    tabBarIcon: HomeTabIcon,
                }}
            />
            <Tabs.Screen
                name="lokasi"
                options={{
                    title: 'Data SPBU & Charger',
                    tabBarIcon: LocationTabIcon,
                }}
            />
            <Tabs.Screen
                name="mapwebview"
                options={{
                    title: 'Peta Persebaran',
                    tabBarIcon: MapTabIcon,
                }}
            />
            <Tabs.Screen
                name="gmap"
                options={{
                    title: 'Peta Google',
                    tabBarIcon: MapTabIcon,
                }}
            />
            <Tabs.Screen
                name="forminputlocation"
                options={{
                    title: 'Tambah Lokasi',
                    tabBarIcon: AddTabIcon,
                }}
            />
            <Tabs.Screen name="explore" options={{ href: null }} />
        </Tabs>
    );
}

type TabIconProps = {
    color: ColorValue;
    focused: boolean;
};

type TabLabelProps = {
    focused: boolean;
    color: ColorValue;
    children: string;
};

function TabLabel({ focused, color, children }: TabLabelProps) {
    return (
        <Text
            numberOfLines={2}
            style={[
                styles.routerLabel,
                { color },
                focused && styles.routerLabelActive,
            ]}
        >
            {children}
        </Text>
    );
}

function IconPill({
    focused,
    children,
}: {
    focused: boolean;
    children: React.ReactNode;
}) {
    return (
        <View style={[styles.iconPill, focused && styles.iconPillActive]}>
            {children}
        </View>
    );
}

function HomeTabIcon({ color, focused }: TabIconProps) {
    return (
        <IconPill focused={focused}>
            <FontAwesome5 name="home" color={color} size={17} />
        </IconPill>
    );
}

function LocationTabIcon({ color, focused }: TabIconProps) {
    return (
        <IconPill focused={focused}>
            {/* Ikon diganti dari "user-graduate" agar sesuai dengan data SPBU & charger */}
            <FontAwesome5 name="gas-pump" color={color} size={17} />
        </IconPill>
    );
}

function AddTabIcon({ color, focused }: TabIconProps) {
    return (
        <IconPill focused={focused}>
            <FontAwesome5 name="plus" color={color} size={17} />
        </IconPill>
    );
}

function MapTabIcon({ focused }: TabIconProps) {
    return (
        <IconPill focused={focused}>
            <Image
                source={MAP_TAB_ICON}
                style={[
                    styles.tabIcon,
                    focused ? styles.tabIconSelected : styles.tabIconUnselected,
                ]}
            />
        </IconPill>
    );
}

export function AppTabs({
    activeTab,
    onTabChange,
}: {
    activeTab: AppTab;
    onTabChange: (tab: AppTab) => void;
}) {
    const insets = useSafeAreaInsets();

    return (
        <View
            style={[
                styles.tabBar,
                { marginBottom: Math.max(insets.bottom, BAR_MARGIN) },
            ]}
        >
            <TabButton
                icon="home"
                label="Beranda"
                selected={activeTab === 'home'}
                onPress={() => onTabChange('home')}
            />
            <TabButton
                icon="gas-pump"
                label="Data SPBU & Charger"
                selected={activeTab === 'locations'}
                onPress={() => onTabChange('locations')}
            />
            <TabButton
                iconSource={MAP_TAB_ICON}
                label="Peta Persebaran"
                selected={activeTab === 'map'}
                onPress={() => onTabChange('map')}
            />
            <TabButton
                iconSource={MAP_TAB_ICON}
                label="Peta Google"
                selected={activeTab === 'gmap'}
                onPress={() => onTabChange('gmap')}
            />
            <TabButton
                icon="plus"
                label="Tambah Lokasi"
                selected={activeTab === 'add'}
                onPress={() => onTabChange('add')}
            />
        </View>
    );
}

function TabButton({
    icon,
    iconSource,
    label,
    selected,
    onPress,
}: {
    icon?: IconName;
    iconSource?: ImageSourcePropType;
    label: string;
    selected: boolean;
    onPress: () => void;
}) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            onPress={onPress}
            style={({ pressed }) => [
                styles.tabButton,
                selected && styles.tabButtonSelected,
                pressed && styles.tabButtonPressed,
            ]}
        >
            {iconSource ? (
                <Image
                    source={iconSource}
                    style={[
                        styles.tabIcon,
                        selected ? styles.tabIconSelected : styles.tabIconUnselected,
                    ]}
                />
            ) : (
                <FontAwesome5
                    name={icon ?? 'circle'}
                    color={selected ? ACTIVE_TAB_COLOR : INACTIVE_TAB_COLOR}
                    size={17}
                />
            )}
            {selected ? (
                <Text numberOfLines={2} style={[styles.tabLabel, styles.selectedTab]}>
                    {label}
                </Text>
            ) : null}
        </Pressable>
    );
}

const barShadow = Platform.select({
    ios: {
        shadowColor: '#0b2530',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.14,
        shadowRadius: 16,
    },
    android: {
        elevation: 14,
    },
    default: {},
});

const styles = StyleSheet.create({
    // Tab bar bawaan expo-router (Tabs)
    floatingBar: {
        height: BAR_HEIGHT,
        marginHorizontal: BAR_MARGIN,
        paddingTop: 6,
        paddingBottom: 6,
        paddingHorizontal: 4,
        borderRadius: BAR_RADIUS,
        borderTopWidth: 0,
        backgroundColor: BAR_BACKGROUND,
        ...barShadow,
    },
    floatingBarItem: {
        borderRadius: 18,
    },
    routerLabel: {
        fontSize: 9.5,
        lineHeight: 12,
        fontWeight: '500',
        textAlign: 'center',
        marginTop: 2,
    },
    routerLabelActive: {
        fontWeight: '700',
    },
    iconPill: {
        width: 46,
        height: 30,
        borderRadius: 15,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    iconPillActive: {
        backgroundColor: ACTIVE_TAB_BG,
    },

    // Tab bar kustom (AppTabs)
    tabBar: {
        height: BAR_HEIGHT,
        marginHorizontal: BAR_MARGIN,
        paddingHorizontal: 6,
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: BAR_RADIUS,
        backgroundColor: BAR_BACKGROUND,
        ...barShadow,
    },
    tabButton: {
        flex: 1,
        height: 54,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        borderRadius: 18,
        paddingHorizontal: 2,
    },
    tabButtonSelected: {
        backgroundColor: ACTIVE_TAB_BG,
    },
    tabButtonPressed: {
        opacity: 0.7,
    },
    tabIcon: {
        width: 18,
        height: 18,
    },
    tabIconSelected: {
        tintColor: ACTIVE_TAB_COLOR,
    },
    tabIconUnselected: {
        tintColor: INACTIVE_TAB_COLOR,
    },
    tabLabel: {
        color: INACTIVE_TAB_COLOR,
        fontSize: 9,
        lineHeight: 11,
        textAlign: 'center',
    },
    selectedTab: {
        color: ACTIVE_TAB_COLOR,
        fontWeight: '700',
    },
});
