import React, { useEffect, useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { update, ref } from 'firebase/database';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FormInput, PrimaryButton } from '../components/ui/FormControls';
import { db } from '../firebase';
import {
    CategoryPicker,
    PLACE_KINDS,
    resolveKind,
    type PlaceKind,
} from '../components/ui/CategoryPicker';

type BrowserDialogs = typeof globalThis & {
    alert?: (message: string) => void;
};

function showFormAlert(
    title: string,
    message: string,
    onConfirm?: () => void,
) {
    if (Platform.OS === 'web') {
        const browserDialogs = globalThis as BrowserDialogs;
        if (typeof browserDialogs.alert !== 'function') {
            console.error('Dialog alert browser tidak tersedia.');
            return;
        }

        browserDialogs.alert(`${title}\n\n${message}`);
        onConfirm?.();
        return;
    }

    if (onConfirm) {
        Alert.alert(title, message, [{ text: 'OK', onPress: onConfirm }]);
    } else {
        Alert.alert(title, message);
    }
}

const App = () => {
    const router = useRouter();
    const params = useLocalSearchParams<{
        id?: string;
        name?: string;
        description?: string;
        coordinates?: string;
        accuration?: string;
        type?: string;
    }>();
    const [name, setName] = useState(params.name ?? '');
    const [description, setDescription] = useState(params.description ?? '');
    const [location, setLocation] = useState(params.coordinates ?? '');
    const [accuration, setAccuration] = useState(params.accuration ?? '');
    // Data lama tanpa field `type` diisi dengan tebakan dari nama/deskripsi;
    // pengguna bisa mengoreksinya sebelum menyimpan.
    const [category, setCategory] = useState<PlaceKind>(
        resolveKind(params.type, params.name, params.description),
    );
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setName(params.name ?? '');
        setDescription(params.description ?? '');
        setLocation(params.coordinates ?? '');
        setAccuration(params.accuration ?? '');
        setCategory(resolveKind(params.type, params.name, params.description));
    }, [params.name, params.description, params.coordinates, params.accuration, params.type]);

    // Get current location
    const getCoordinates = async () => {
        try {
            setLoading(true);


            // 1. Cek apakah layanan GPS / lokasi aktif di perangkat
            const isServicesEnabled = await Location.hasServicesEnabledAsync();
            if (!isServicesEnabled) {
                if (Platform.OS === 'android') {
                    try {
                        await Location.enableNetworkProviderAsync();
                    } catch {
                        showFormAlert(
                            'Layanan Lokasi Nonaktif',
                            'Silakan aktifkan GPS / layanan lokasi di pengaturan perangkat Anda untuk melanjutkan.'
                        );
                        return;
                    }
                } else {
                    showFormAlert(
                        'Layanan Lokasi Nonaktif',
                        'Silakan aktifkan GPS / layanan lokasi di pengaturan perangkat Anda untuk melanjutkan.'
                    );
                    return;
                }
            }


            // 2. Minta izin akses lokasi foreground
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showFormAlert(
                    'Izin Ditolak',
                    'Aplikasi memerlukan izin untuk mengakses lokasi perangkat.'
                );
                return;
            }


            // 3. Ambil posisi saat ini
            let currentLocation: Location.LocationObject | null = null;
            try {
                currentLocation = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
            } catch (posError) {
                console.warn('Gagal mendapatkan posisi realtime, mencoba posisi terakhir:', posError);
                // Fallback jika getCurrentPosition gagal/timeout (misal pada emulator atau sinyal GPS lemah)
                currentLocation = await Location.getLastKnownPositionAsync({});
            }


            if (!currentLocation) {
                showFormAlert(
                    'Gagal Mendapatkan Lokasi',
                    'Tidak dapat menentukan lokasi saat ini. Pastikan GPS aktif dan coba beberapa saat lagi.'
                );
                return;
            }


            const coords = `${currentLocation.coords.latitude},${currentLocation.coords.longitude}`;
            setLocation(coords);


            const accuracy = currentLocation.coords.accuracy;
            setAccuration(accuracy != null ? `${accuracy.toFixed(1)} m` : '-');
        } catch (error: any) {
            console.error('Error saat mengambil koordinat:', error);
            showFormAlert(
                'Error Lokasi',
                error?.message || 'Terjadi kesalahan saat mengambil koordinat lokasi.'
            );
        } finally {
            setLoading(false);
        }
    };


    const saveLocation = async () => {
        if (!params.id) {
            showFormAlert('Gagal Menyimpan', 'ID lokasi tidak ditemukan.');
            return;
        }

        try {
            setSaving(true);
            await update(ref(db, `points/${params.id}`), {
                name,
                description,
                coordinates: location,
                accuration,
                type: category,
            });
            const categoryLabel =
                PLACE_KINDS.find((kind) => kind.value === category)?.label ?? category;
            showFormAlert(
                'Perubahan Disimpan',
                `Kategori: ${categoryLabel}\nNama: ${name}\nKoordinat: ${location}\nAkurasi: ${accuration}`,
                () => router.back(),
            );
        } catch (error) {
            console.error('Gagal memperbarui data lokasi:', error);
            showFormAlert('Gagal Menyimpan', 'Gagal memperbarui data lokasi.');
        } finally {
            setSaving(false);
        }
    };


    return (
        <SafeAreaProvider style={{ flex: 1, backgroundColor: '#f6f8f7' }}>
            <SafeAreaView style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.hero}>
                        <View pointerEvents="none" style={styles.heroDecor} />
                        <View style={styles.heroIcon}>
                            <FontAwesome5 name="pen" color="#fff" size={18} />
                        </View>
                        <View style={styles.heroCopy}>
                            <Text style={styles.heroTitle}>Edit Lokasi</Text>
                            <Text style={styles.heroText}>Perbarui data SPBU atau charger yang sudah tersimpan.</Text>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionLabel}>Kategori</Text>
                        <CategoryPicker value={category} onChange={setCategory} />

                        <FormInput
                            label="Nama"
                            placeholder="Isikan nama objek"
                            value={name}
                            onChangeText={setName}
                        />
                        <FormInput
                            label="Deskripsi"
                            multiline
                            numberOfLines={4}
                            placeholder="Isikan deskripsi objek"
                            value={description}
                            onChangeText={setDescription}
                        />
                        <FormInput
                            label="Koordinat"
                            placeholder="Isikan koordinat (contoh: -6.200000,106.816666)"
                            value={location}
                            onChangeText={setLocation}
                        />
                        <FormInput
                            label="Akurasi"
                            placeholder="Isikan akurasi (contoh: 5 meter)"
                            value={accuration}
                            onChangeText={setAccuration}
                        />

                        <View style={styles.buttons}>
                            <PrimaryButton
                                variant="secondary"
                                icon="crosshairs"
                                title="Ambil lokasi saat ini"
                                onPress={getCoordinates}
                                loading={loading}
                            />
                            <PrimaryButton
                                icon="save"
                                title="Simpan perubahan"
                                onPress={saveLocation}
                                loading={saving}
                            />
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 32,
        gap: 14,
    },
    hero: {
        minHeight: 96,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        overflow: 'hidden',
        borderRadius: 22,
        backgroundColor: '#0b6f73',
    },
    heroDecor: {
        position: 'absolute',
        right: -30,
        top: -40,
        width: 130,
        height: 130,
        borderRadius: 65,
        backgroundColor: 'rgba(255,255,255,0.10)',
    },
    heroIcon: {
        width: 46,
        height: 46,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 15,
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    heroCopy: {
        flex: 1,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '700',
    },
    heroText: {
        marginTop: 3,
        color: 'rgba(255,255,255,0.85)',
        fontSize: 12,
        lineHeight: 17,
    },
    card: {
        padding: 18,
        borderWidth: 1,
        borderColor: '#edf0f2',
        borderRadius: 22,
        backgroundColor: '#fff',
        shadowColor: '#17324d',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.07,
        shadowRadius: 9,
        elevation: 2,
    },
    sectionLabel: {
        color: '#26343b',
        fontSize: 13,
        fontWeight: '700',
    },
    errorText: {
        marginTop: 2,
        color: '#b54743',
        fontSize: 13,
    },
    buttons: {
        marginTop: 22,
        gap: 10,
    },
});

export default App;
