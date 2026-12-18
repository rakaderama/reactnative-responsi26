import React, { useState, useEffect, useCallback, useMemo, type ComponentProps } from 'react';
import { FontAwesome5, FontAwesome6 } from '@expo/vector-icons';
import {
    StyleSheet, Text, View, SectionList, ActivityIndicator, RefreshControl, TouchableOpacity, Alert, Platform, TextInput
} from 'react-native';
import { ref, onValue, remove } from 'firebase/database';
import { useRouter } from 'expo-router';
import { db } from '../../firebase';
import { resolveKind, type PlaceKind } from '../../components/ui/CategoryPicker';

type IconName = ComponentProps<typeof FontAwesome5>['name'];

type LocationPoint = {
    id: string;
    name?: string;
    description?: string;
    coordinates?: string;
    accuration?: string;
    kind: PlaceKind;
};

type LocationSection = {
    title: string;
    data: LocationPoint[];
};

type BrowserDialogs = typeof globalThis & {
    alert?: (message: string) => void;
    confirm?: (message: string) => boolean;
};

const PRIMARY = '#087f82';

type FilterValue = 'all' | PlaceKind;

const FILTERS: { value: FilterValue; label: string; icon: IconName }[] = [
    { value: 'all', label: 'Semua', icon: 'layer-group' },
    { value: 'spbu', label: 'SPBU', icon: 'gas-pump' },
    { value: 'charger', label: 'Charger', icon: 'bolt' },
];
const CHARGER_COLOR = '#d98a00';
const CHARGER_SOFT = '#fff3d9';

export default function LokasiScreen() {
    const router = useRouter();
    const [sections, setSections] = useState<LocationSection[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState<FilterValue>('all');
    const [deletingIds, setDeletingIds] = useState<Set<string>>(() => new Set());
    const allPoints = sections.flatMap((section) => section.data);
    const locationCount = allPoints.length;
    const chargerCount = allPoints.filter((point) => point.kind === 'charger').length;
    const spbuCount = locationCount - chargerCount;
    const visibleSections = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sections
            .map((section) => ({
                ...section,
                data: section.data.filter(
                    (point) =>
                        (filter === 'all' || point.kind === filter) &&
                        (q === '' ||
                            `${point.name ?? ''} ${point.description ?? ''} ${point.coordinates ?? ''}`
                                .toLowerCase()
                                .includes(q)),
                ),
            }))
            .filter((section) => section.data.length > 0);
    }, [sections, query, filter]);
    const browserDialogs = globalThis as BrowserDialogs;

    useEffect(() => {
        const pointsRef = ref(db, 'points/');
        const unsubscribe = onValue(pointsRef, (snapshot) => {
            const data: unknown = snapshot.val();
            const points: LocationPoint[] =
                typeof data === 'object' && data !== null
                    ? Object.entries(data).flatMap(([id, value]) => {
                        if (typeof value !== 'object' || value === null) {
                            return [];
                        }

                        const record = value as Record<string, unknown>;
                        const name =
                            typeof record.name === 'string'
                                ? record.name
                                : undefined;
                        const description =
                            typeof record.description === 'string'
                                ? record.description
                                : undefined;
                        return [
                            {
                                id,
                                name,
                                description,
                                coordinates:
                                    typeof record.coordinates === 'string'
                                        ? record.coordinates
                                        : undefined,
                                accuration:
                                    typeof record.accuration === 'string'
                                        ? record.accuration
                                        : undefined,
                                kind: resolveKind(record.type, name, description),
                            },
                        ];
                    })
                    : [];

            setSections(
                [
                    {
                        title: 'Daftar SPBU',
                        data: points.filter((point) => point.kind === 'spbu'),
                    },
                    {
                        title: 'Daftar Charger',
                        data: points.filter((point) => point.kind === 'charger'),
                    },
                ].filter((section) => section.data.length > 0),
            );
            setLoadError(false);
            setLoading(false);
        }, (error) => {
            console.error('Gagal memuat data SPBU & charger:', error);
            setLoadError(true);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        setTimeout(() => {
            setRefreshing(false);
        }, 1000);
    }, []);

    const deleteLocation = async (id: string) => {
        setDeletingIds((current) => new Set(current).add(id));
        try {
            await remove(ref(db, `points/${id}`));
        } catch (error) {
            console.error('Gagal menghapus data lokasi:', error);
            const message = 'Gagal menghapus lokasi. Periksa koneksi Anda, lalu coba lagi.';
            if (Platform.OS === 'web' && typeof browserDialogs.alert === 'function') {
                browserDialogs.alert(message);
            } else {
                Alert.alert('Gagal Menghapus Lokasi', message);
            }
        } finally {
            setDeletingIds((current) => {
                const next = new Set(current);
                next.delete(id);
                return next;
            });
        }
    };

    const handleDelete = (id: string) => {
        const message = 'Apakah Anda yakin ingin menghapus lokasi ini?';
        if (Platform.OS === 'web') {
            if (typeof browserDialogs.confirm !== 'function') {
                console.error('Dialog konfirmasi browser tidak tersedia.');
                return;
            }
            if (browserDialogs.confirm(message)) {
                deleteLocation(id);
            }
            return;
        }

        Alert.alert('Hapus Lokasi', message, [
            { text: 'Batal', style: 'cancel' },
            {
                text: 'Hapus',
                onPress: () => {
                    deleteLocation(id);
                },
                style: 'destructive',
            },
        ]);
    };

    const handleEdit = (item: LocationPoint) => {
        router.push({
            pathname: '/formeditlocation',
            params: {
                id: item.id,
                name: item.name ?? '',
                description: item.description ?? '',
                coordinates: item.coordinates ?? '',
                accuration: item.accuration ?? '',
                type: item.kind,
            },
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.pageHeader}>
                <View style={styles.titleRow}>
                    <View style={styles.titleIcon}>
                        <FontAwesome5 name="gas-pump" color="#087f82" size={20} />
                    </View>
                    <View style={styles.titleCopy}>
                        <Text style={styles.eyebrow}>SEBARAN ENERGI KENDARAAN</Text>
                        <Text style={styles.pageTitle}>Data SPBU & Charger</Text>
                    </View>
                </View>
                <Text style={styles.subtitle}>
                    Kelola SPBU dan stasiun charger kendaraan listrik yang sudah Anda simpan.
                </Text>
                <View style={styles.summaryCard}>
                    <View>
                        <Text style={styles.summaryLabel}>TOTAL LOKASI</Text>
                        <Text style={styles.summaryCount}>{locationCount}</Text>
                    </View>
                    <View style={styles.summaryBreakdown}>
                        <View style={styles.summaryChip}>
                            <FontAwesome5 name="gas-pump" color={PRIMARY} size={12} />
                            <Text style={styles.summaryChipText}>{spbuCount} SPBU</Text>
                        </View>
                        <View style={[styles.summaryChip, styles.summaryChipCharger]}>
                            <FontAwesome5 name="bolt" color={CHARGER_COLOR} size={12} />
                            <Text style={[styles.summaryChipText, styles.summaryChipTextCharger]}>
                                {chargerCount} Charger
                            </Text>
                        </View>
                    </View>
                </View>

                <View style={styles.searchBox}>
                    <FontAwesome5 name="search" color="#819097" size={14} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Cari nama, deskripsi, atau koordinat"
                        placeholderTextColor="#9aa7ad"
                        value={query}
                        onChangeText={setQuery}
                        returnKeyType="search"
                        accessibilityLabel="Cari SPBU atau charger"
                    />
                    {query.length > 0 ? (
                        <TouchableOpacity
                            onPress={() => setQuery('')}
                            accessibilityRole="button"
                            accessibilityLabel="Hapus pencarian"
                        >
                            <FontAwesome5 name="times-circle" solid color="#9aa7ad" size={16} />
                        </TouchableOpacity>
                    ) : null}
                </View>
                <View style={styles.chipsRow}>
                    {FILTERS.map((item) => {
                        const active = filter === item.value;
                        return (
                            <TouchableOpacity
                                key={item.value}
                                onPress={() => setFilter(item.value)}
                                style={[styles.chip, active && styles.chipActive]}
                                accessibilityRole="button"
                                accessibilityState={{ selected: active }}
                            >
                                <FontAwesome5
                                    name={item.icon}
                                    size={12}
                                    color={active ? '#fff' : PRIMARY}
                                />
                                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            {loading ? (
                <View style={styles.stateContainer}>
                    <ActivityIndicator size="large" color="#087f82" />
                    <Text style={styles.stateHint}>Memuat data SPBU & charger...</Text>
                </View>
            ) : loadError ? (
                <View style={styles.stateContainer}>
                    <StateCard
                        icon="exclamation-circle"
                        message="Gagal memuat data SPBU & charger."
                        hint="Periksa koneksi Anda, lalu coba lagi."
                        error
                    />
                </View>
            ) : visibleSections.length > 0 ? (
                <SectionList
                    style={styles.list}
                    contentContainerStyle={styles.listContent}
                    sections={visibleSections}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <LocationCard
                            item={item}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            deleting={deletingIds.has(item.id)}
                        />
                    )}
                    renderSectionHeader={({ section }) => (
                        <View style={styles.sectionHeader}>
                            <Text style={styles.sectionTitle}>{section.title}</Text>
                            <Text style={styles.sectionCount}>{section.data.length}</Text>
                        </View>
                    )}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor="#087f82"
                            colors={['#087f82']}
                        />
                    }
                />
            ) : (
                <View style={styles.stateContainer}>
                    {sections.length > 0 ? (
                        <StateCard
                            icon="search"
                            message="Tidak ada hasil yang cocok."
                            hint="Coba kata kunci lain atau ubah filter kategori."
                        />
                    ) : (
                        <StateCard
                            icon="charging-station"
                            message="Belum ada data SPBU atau charger."
                            hint="SPBU dan charger yang Anda tambahkan akan muncul di sini."
                        />
                    )}
                </View>
            )}
        </View>
    );
}

function LocationCard({
    item,
    onEdit,
    onDelete,
    deleting,
}: {
    item: LocationPoint;
    onEdit: (item: LocationPoint) => void;
    onDelete: (id: string) => void;
    deleting: boolean;
}) {
    const isCharger = item.kind === 'charger';

    return (
        <View style={styles.locationCard}>
            <View style={styles.locationHeading}>
                <View style={[styles.locationIcon, isCharger && styles.locationIconCharger]}>
                    <FontAwesome5
                        name={isCharger ? 'bolt' : 'gas-pump'}
                        color={isCharger ? CHARGER_COLOR : PRIMARY}
                        size={16}
                    />
                </View>
                <View style={styles.locationTitleCopy}>
                    <Text style={styles.locationName}>{item.name ?? 'Tanpa nama'}</Text>
                    <Text
                        style={[
                            styles.kindTag,
                            isCharger ? styles.kindTagCharger : styles.kindTagSpbu,
                        ]}
                    >
                        {isCharger ? 'Charger' : 'SPBU'}
                    </Text>
                </View>
                <View style={styles.actions}>
                    <TouchableOpacity
                        onPress={() => onEdit(item)}
                        style={styles.actionButton}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit lokasi ${item.name ?? 'Tanpa nama'}`}
                    >
                        <FontAwesome6 name="pencil" size={20} iconStyle="solid" color="#ffa500ff" />
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => onDelete(item.id)}
                        style={styles.actionButton}
                        disabled={deleting}
                        accessibilityRole="button"
                        accessibilityLabel={`Hapus lokasi ${item.name ?? 'Tanpa nama'}`}
                        accessibilityState={{ disabled: deleting, busy: deleting }}
                    >
                        <FontAwesome6
                            name="trash"
                            size={20}
                            iconStyle="solid"
                            color="#f00"
                        />
                    </TouchableOpacity>
                </View>
            </View>
            <Text style={styles.description}>
                {item.description || 'Tidak ada deskripsi.'}
            </Text>
            <View style={styles.coordinatesRow}>
                <FontAwesome5 name="crosshairs" color="#687780" size={13} />
                <View style={styles.coordinatesCopy}>
                    <Text style={styles.coordinatesLabel}>KOORDINAT</Text>
                    <Text style={styles.coordinatesValue}>
                        {item.coordinates || 'Belum tersedia'}
                    </Text>
                </View>
            </View>
        </View>
    );
}

function StateCard({
    icon,
    message,
    hint,
    error = false,
}: {
    icon: IconName;
    message: string;
    hint: string;
    error?: boolean;
}) {
    return (
        <View style={styles.stateCard}>
            <View style={[styles.stateIcon, error && styles.errorIcon]}>
                <FontAwesome5
                    name={icon}
                    color={error ? '#b54743' : '#087f82'}
                    size={21}
                />
            </View>
            <Text style={styles.stateMessage}>{message}</Text>
            <Text style={styles.stateHint}>{hint}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingTop: 20,
        paddingHorizontal: 20,
        backgroundColor: '#f6f8f7',
    },
    pageHeader: {
        marginBottom: 20,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    titleIcon: {
        width: 46,
        height: 46,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 15,
        backgroundColor: '#e5f2ef',
    },
    titleCopy: {
        flex: 1,
    },
    eyebrow: {
        color: '#087f82',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 1.1,
    },
    pageTitle: {
        marginTop: 2,
        color: '#20272b',
        fontSize: 24,
        fontWeight: '700',
    },
    subtitle: {
        marginTop: 13,
        color: '#687780',
        fontSize: 13,
        lineHeight: 19,
    },
    summaryCard: {
        marginTop: 18,
        paddingHorizontal: 17,
        paddingVertical: 13,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 15,
        backgroundColor: '#0b6f73',
    },
    summaryLabel: {
        color: 'rgba(255,255,255,0.78)',
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.8,
    },
    summaryCount: {
        marginTop: 3,
        color: '#fff',
        fontSize: 23,
        fontWeight: '700',
    },
    summaryBreakdown: {
        gap: 7,
        alignItems: 'flex-end',
    },
    summaryChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
        backgroundColor: '#fff',
    },
    summaryChipCharger: {
        backgroundColor: CHARGER_SOFT,
    },
    summaryChipText: {
        color: PRIMARY,
        fontSize: 12,
        fontWeight: '700',
    },
    summaryChipTextCharger: {
        color: CHARGER_COLOR,
    },
    searchBox: {
        marginTop: 14,
        height: 46,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        borderWidth: 1.5,
        borderColor: '#e1e8ea',
        borderRadius: 14,
        backgroundColor: '#fff',
    },
    searchInput: {
        flex: 1,
        height: '100%',
        color: '#20272b',
        fontSize: 13,
    },
    chipsRow: {
        marginTop: 10,
        flexDirection: 'row',
        gap: 8,
    },
    chip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 13,
        paddingVertical: 8,
        borderWidth: 1.5,
        borderColor: '#d6e6e4',
        borderRadius: 18,
        backgroundColor: '#fff',
    },
    chipActive: {
        borderColor: PRIMARY,
        backgroundColor: PRIMARY,
    },
    chipText: {
        color: PRIMARY,
        fontSize: 12,
        fontWeight: '700',
    },
    chipTextActive: {
        color: '#fff',
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingBottom: 20,
    },
    sectionHeader: {
        marginBottom: 11,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    sectionTitle: {
        color: '#26343b',
        fontSize: 15,
        fontWeight: '700',
    },
    sectionCount: {
        minWidth: 26,
        paddingHorizontal: 8,
        paddingVertical: 3,
        overflow: 'hidden',
        borderRadius: 10,
        backgroundColor: '#e5f2ef',
        color: '#087f82',
        fontSize: 11,
        fontWeight: '700',
        textAlign: 'center',
    },
    locationCard: {
        marginBottom: 11,
        padding: 15,
        borderWidth: 1,
        borderColor: '#edf0f2',
        borderRadius: 16,
        backgroundColor: '#fff',
        shadowColor: '#17324d',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 7,
        elevation: 2,
    },
    locationHeading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    locationIcon: {
        width: 34,
        height: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 11,
        backgroundColor: '#e9f5f3',
    },
    locationIconCharger: {
        backgroundColor: CHARGER_SOFT,
    },
    locationTitleCopy: {
        flex: 1,
        alignItems: 'flex-start',
        gap: 4,
    },
    locationName: {
        color: '#20272b',
        fontSize: 16,
        fontWeight: '700',
    },
    kindTag: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        overflow: 'hidden',
        borderRadius: 8,
        fontSize: 10,
        fontWeight: '700',
    },
    kindTagSpbu: {
        backgroundColor: '#e5f2ef',
        color: PRIMARY,
    },
    kindTagCharger: {
        backgroundColor: CHARGER_SOFT,
        color: CHARGER_COLOR,
    },
    actions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionButton: {
        padding: 8,
    },
    description: {
        marginTop: 12,
        color: '#687780',
        fontSize: 13,
        lineHeight: 19,
    },
    coordinatesRow: {
        marginTop: 14,
        paddingTop: 12,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 9,
        borderTopWidth: StyleSheet.hairlineWidth,
        borderTopColor: '#e8edef',
    },
    coordinatesCopy: {
        flex: 1,
    },
    coordinatesLabel: {
        color: '#819097',
        fontSize: 9,
        fontWeight: '700',
        letterSpacing: 0.7,
    },
    coordinatesValue: {
        marginTop: 3,
        color: '#35464d',
        fontSize: 12,
        lineHeight: 17,
    },
    stateContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 30,
    },
    stateCard: {
        width: '100%',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 27,
        borderWidth: 1,
        borderColor: '#edf0f2',
        borderRadius: 17,
        backgroundColor: '#fff',
    },
    stateIcon: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 16,
        backgroundColor: '#e9f5f3',
    },
    errorIcon: {
        backgroundColor: '#fff0ee',
    },
    stateMessage: {
        marginTop: 14,
        color: '#26343b',
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center',
    },
    stateHint: {
        marginTop: 6,
        color: '#7b8790',
        fontSize: 12,
        lineHeight: 18,
        textAlign: 'center',
    },
});
