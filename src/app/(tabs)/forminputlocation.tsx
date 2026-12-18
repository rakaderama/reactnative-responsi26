import React, { useState } from 'react';
import {
    Alert,
    Platform,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import { push, ref } from 'firebase/database';
import { FormInput, PrimaryButton } from '../../components/ui/FormControls';
import { db } from '../../firebase';
import {
    CategoryPicker,
    PLACE_KINDS,
    type PlaceKind,
} from '../../components/ui/CategoryPicker';
import LocationPickerModal from '../../components/map/LocationPickerModal';

const App = () => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [accuration, setAccuration] = useState('');
    const [category, setCategory] = useState<PlaceKind | null>(null);
    const [categoryError, setCategoryError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [locationPickerVisible, setLocationPickerVisible] = useState(false);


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
                        Alert.alert(
                            'Layanan Lokasi Nonaktif',
                            'Silakan aktifkan GPS / layanan lokasi di pengaturan perangkat Anda untuk melanjutkan.'
                        );
                        return;
                    }
                } else {
                    Alert.alert(
                        'Layanan Lokasi Nonaktif',
                        'Silakan aktifkan GPS / layanan lokasi di pengaturan perangkat Anda untuk melanjutkan.'
                    );
                    return;
                }
            }


            // 2. Minta izin akses lokasi foreground
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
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
                Alert.alert(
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
            Alert.alert(
                'Error Lokasi',
                error?.message || 'Terjadi kesalahan saat mengambil koordinat lokasi.'
            );
        } finally {
            setLoading(false);
        }
    };


    const handleSelectCategory = (kind: PlaceKind) => {
        setCategory(kind);
        setCategoryError(false);
    };

    const handleManualLocationSelect = ({
        latitude,
        longitude,
    }: {
        latitude: number;
        longitude: number;
    }) => {
        setLocation(`${latitude.toFixed(6)},${longitude.toFixed(6)}`);
        setAccuration('Dipilih manual dari peta');
        setLocationPickerVisible(false);
    };


    const saveLocation = async () => {
        if (!category) {
            // Pesan ditampilkan inline di bawah pilihan kategori (aman di web maupun perangkat).
            setCategoryError(true);
            return;
        }

        try {
            const locationsRef = ref(db, 'points/');
            await push(locationsRef, {
                name,
                description,
                coordinates: location,
                accuration,
                type: category,
            });
            const categoryLabel =
                PLACE_KINDS.find((kind) => kind.value === category)?.label ?? category;
            Alert.alert(
                'Data Tersimpan',
                `Kategori: ${categoryLabel}\nNama: ${name}\nKoordinat: ${location}\nAkurasi: ${accuration}`,
            );
            setName('');
            setDescription('');
            setLocation('');
            setAccuration('');
            setCategory(null);
            setCategoryError(false);
        } catch (error) {
            console.error('Error adding location:', error);
            Alert.alert('Error', 'Gagal menyimpan data');
        }
    };


    return (
        <SafeAreaProvider style={styles.provider}>
            <SafeAreaView style={styles.screen}>
                <View style={styles.content}>
                    <View style={styles.hero}>
                        <View pointerEvents="none" style={styles.heroDecor} />
                        <View style={styles.heroIcon}>
                            <FontAwesome5 name="plus" color="#fff" size={18} />
                        </View>
                        <View style={styles.heroCopy}>
                            <Text style={styles.heroTitle}>Tambah Lokasi</Text>
                            <Text style={styles.heroText}>Daftarkan SPBU atau charger kendaraan listrik baru.</Text>
                        </View>
                    </View>

                    <View style={styles.card}>
                        <Text style={styles.sectionLabel}>Kategori</Text>
                        <CategoryPicker
                            value={category}
                            onChange={handleSelectCategory}
                            compact
                        />
                        {categoryError ? (
                            <Text style={styles.errorText}>
                                Pilih kategori: SPBU Bensin atau Charger Kendaraan Listrik.
                            </Text>
                        ) : null}
                        <FormInput
                            label="Nama"
                            compact
                            placeholder="Isikan nama objek"
                            value={name}
                            onChangeText={setName}
                        />
                        <FormInput
                            label="Deskripsi"
                            compact
                            multiline
                            numberOfLines={2}
                            placeholder="Isikan deskripsi objek"
                            value={description}
                            onChangeText={setDescription}
                        />
                        <FormInput
                            label="Koordinat"
                            compact
                            placeholder="Isikan koordinat (contoh: -6.200000,106.816666)"
                            value={location}
                            onChangeText={setLocation}
                        />
                        <FormInput
                            label="Akurasi"
                            compact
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
                                compact
                            />
                            <PrimaryButton
                                variant="secondary"
                                icon="map-marker-alt"
                                title="Letakkan titik secara manual"
                                onPress={() => setLocationPickerVisible(true)}
                                compact
                            />
                            <PrimaryButton
                                icon="save"
                                title="Simpan lokasi"
                                onPress={saveLocation}
                                compact
                            />
                        </View>
                    </View>
                </View>
                <LocationPickerModal
                    visible={locationPickerVisible}
                    onCancel={() => setLocationPickerVisible(false)}
                    onSelect={handleManualLocationSelect}
                />
            </SafeAreaView>
        </SafeAreaProvider>
    );
};

const styles = StyleSheet.create({
    provider: {
        flex: 1,
        backgroundColor: '#f6f8f7',
    },
    screen: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 6,
        paddingBottom: 6,
        gap: 6,
    },
    hero: {
        minHeight: 60,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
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
        width: 38,
        height: 38,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 13,
        backgroundColor: 'rgba(255,255,255,0.18)',
    },
    heroCopy: {
        flex: 1,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
    heroText: {
        marginTop: 3,
        color: 'rgba(255,255,255,0.85)',
        fontSize: 12,
        lineHeight: 17,
    },
    card: {
        padding: 10,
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
        marginTop: 8,
        gap: 5,
    },
});

export default App;
