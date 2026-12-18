import { FontAwesome5 } from '@expo/vector-icons';
import { onValue, ref } from 'firebase/database';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useState, type ComponentProps } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnimatedEntrance } from '../../components/ui/AnimatedEntrance';
import { db } from '../../firebase';
import { resolveKind, type PlaceKind } from '../../components/ui/CategoryPicker';
import {
  CinzelDecorative_900Black,
  useFonts,
} from '@expo-google-fonts/cinzel-decorative';

type IconName = ComponentProps<typeof FontAwesome5>['name'];

type LocationPoint = {
  id: string;
  name?: string;
  description?: string;
  coordinates?: string;
  kind: PlaceKind;
};

type LandmarkItem = {
  id: 'tugu' | 'malioboro' | 'tamansari';
  name: string;
  area: string;
  file: string;
  lat: number;
  lng: number;
};

const PRIMARY = '#065759';
const PRIMARY_MID = '#087f82';
const PRIMARY_SOFT = '#e3f3f1';
const CHARGER_COLOR = '#c97a00';
const CHARGER_SOFT = '#fff2d6';
const GOLD_ACCENT = '#c88a2b';
const BG_CREAM = '#f8f5ef';

/* Foto khas Jogja dari Wikimedia Commons. */
const commonsUrl = (file: string, width: number) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=${width}`;

const commonsPage = (file: string) =>
  `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;

const HERO_PHOTO = 'Tugu Jogja at night.jpg';

const LANDMARKS: LandmarkItem[] = [
  {
    id: 'tugu',
    name: 'Tugu Jogja',
    area: 'Jetis • Pusat Kota',
    file: HERO_PHOTO,
    lat: -7.7829,
    lng: 110.3671,
  },
  {
    id: 'malioboro',
    name: 'Malioboro',
    area: 'Gedongtengen',
    file: 'Malioboro Street, Yogyakarta.JPG',
    lat: -7.7926,
    lng: 110.3658,
  },
  {
    id: 'tamansari',
    name: 'Taman Sari',
    area: 'Kraton',
    file: 'Eastern face of west gate, Taman Sari, Yogyakarta, 2014-04-24 (from 19 images).jpg',
    lat: -7.81,
    lng: 110.3592,
  },
];

/* Jarak garis lurus (km) dari sebuah ikon kota ke titik "lat, lng". */
function distanceKm(lat: number, lng: number, coordinates?: string) {
  const [a, b] = (coordinates ?? '').split(',').map(parseFloat);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
  const rad = Math.PI / 180;
  const x = (b - lng) * rad * Math.cos(((a + lat) / 2) * rad);
  return Math.hypot(x, (a - lat) * rad) * 6371;
}

function parsePoints(data: unknown): LocationPoint[] {
  if (typeof data !== 'object' || data === null) {
    return [];
  }

  return Object.entries(data).flatMap(([id, value]) => {
    if (typeof value !== 'object' || value === null) {
      return [];
    }
    const record = value as Record<string, unknown>;
    const name = typeof record.name === 'string' ? record.name : undefined;
    const description =
      typeof record.description === 'string' ? record.description : undefined;
    const coordinates =
      typeof record.coordinates === 'string' ? record.coordinates : undefined;

    return [
      {
        id,
        name,
        description,
        coordinates,
        kind: resolveKind(record.type, name, description),
      },
    ];


  });
}

const SHORTCUTS: {
  icon: IconName;
  title: string;
  hint: string;
  href: Href;
  gold?: boolean;
}[] = [
    {
      icon: 'gas-pump',
      title: 'Data SPBU & Charger',
      hint: 'Lihat, ubah, dan hapus data',
      href: '/lokasi' as Href,
    },
    {
      icon: 'map-marked-alt',
      title: 'Peta Persebaran',
      hint: 'Sebaran titik di peta',
      href: '/mapwebview' as Href,
      gold: true,
    },
    {
      icon: 'map',
      title: 'Peta Google',
      hint: 'Buka dengan Google Maps',
      href: '/gmap' as Href,
    },
    {
      icon: 'plus-circle',
      title: 'Tambah Lokasi',
      hint: 'Daftarkan SPBU atau charger baru',
      href: '/forminputlocation' as Href,
      gold: true,
    },
  ];

function HomeScreen() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({ CinzelDecorative_900Black });
  const goToData = () => router.navigate('/lokasi' as Href);

  const [points, setPoints] = useState<LocationPoint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, 'points/'),
      (snapshot) => {
        setPoints(parsePoints(snapshot.val()));
        setLoading(false);
      },
      (error) => {
        console.error('Gagal memuat data beranda:', error);
        setLoading(false);
      },
    );

    return () => unsubscribe();


  }, []);

  const spbuCount = useMemo(
    () => points.filter((point) => point.kind === 'spbu').length,
    [points],
  );
  const chargerCount = points.length - spbuCount;

  const spbuPercent =
    points.length > 0 ? Math.round((spbuCount / points.length) * 100) : 50;
  const chargerPercent = points.length > 0 ? 100 - spbuPercent : 50;

  return (
    <View style={styles.screen}>
      <Image
        source={require('../../../assets/images/tugu.jpg')}
        resizeMode="cover"
        style={styles.pageBackgroundImage}
      />
      <View pointerEvents="none" style={styles.pageBackgroundOverlay} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedEntrance delay={120}>
          <View style={styles.content}>
            <Text style={[styles.appTitle, fontsLoaded ? styles.appTitleFont : styles.appTitleFallback]}>
              EnergiMap
            </Text>
            {/* PANEL STATISTIK TERPADU */}
            <View style={styles.statsPanel}>
              <View style={styles.statsRow}>
                <StatCard
                  icon="map-marker-alt"
                  label="Total lokasi"
                  value={points.length}
                  onPress={goToData}
                  loading={loading}
                />
                <StatCard
                  icon="gas-pump"
                  label="SPBU"
                  value={spbuCount}
                  onPress={goToData}
                  loading={loading}
                />
                <StatCard
                  icon="bolt"
                  label="Charger EV"
                  value={chargerCount}
                  onPress={goToData}
                  loading={loading}
                  accent
                />
              </View>

              {/* Bilah rasio energi wilayah Jogja */}
              <View style={styles.ratioSection}>
                <View style={styles.ratioHeader}>
                  <Text style={styles.ratioLabel}>Rasio Energi Wilayah Jogja</Text>
                  <Text style={styles.ratioValue}>
                    {loading
                      ? 'Memuat...'
                      : `SPBU ${spbuPercent}% • EV ${chargerPercent}%`}
                  </Text>
                </View>
                <View style={styles.ratioTrack}>
                  <View
                    style={[
                      styles.ratioFillSpbu,
                      { flex: Math.max(spbuPercent, 8) },
                    ]}
                  />
                  <View
                    style={[
                      styles.ratioFillCharger,
                      { flex: Math.max(chargerPercent, 8) },
                    ]}
                  />
                </View>
              </View>
            </View>

            {/* MENU CEPAT */}
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <View style={styles.goldDiamond} />
                <Text style={styles.sectionTitle}>Menu cepat</Text>
              </View>
              <Text style={styles.sectionSub}>Akses langsung</Text>
            </View>

            <View style={styles.shortcutGrid}>
              {SHORTCUTS.map((item) => (
                <Pressable
                  key={item.title}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                  onPress={() => router.navigate(item.href)}
                  style={({ pressed }) => [
                    styles.shortcut,
                    pressed && styles.pressed,
                  ]}
                >
                  <View style={styles.shortcutTopRow}>
                    <View
                      style={[
                        styles.shortcutIcon,
                        item.gold && styles.shortcutIconGold,
                      ]}
                    >
                      <FontAwesome5
                        name={item.icon}
                        color={item.gold ? CHARGER_COLOR : PRIMARY_MID}
                        size={15}
                      />
                    </View>
                    <View style={styles.shortcutArrow}>
                      <FontAwesome5
                        name="chevron-right"
                        color="#8c8170"
                        size={10}
                      />
                    </View>
                  </View>
                  <Text style={styles.shortcutTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.shortcutHint} numberOfLines={2}>
                    {item.hint}
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* JELAJAH IKON KOTA YOGYAKARTA */}
            <JogjaExplorer
              points={points}
              loading={loading}
              onSelectPlace={(place) =>
                router.navigate({
                  pathname: '/mapwebview',
                  params: {
                    targetId: place.id,
                    routeRequestId: String(Date.now()),
                  },
                } as Href)
              }
            />

            {/* FOOTER KHAS YOGYAKARTA */}
            <View style={styles.footer}>
              <View style={styles.footerLine} />
              <View style={styles.footerCenter}>
                <FontAwesome5 name="bolt" color={GOLD_ACCENT} size={12} />
                <Text style={styles.footerText}>
                  Jogja Istimewa • SPBU & Charger EV
                </Text>
              </View>
              <View style={styles.footerLine} />
            </View>
          </View>
        </AnimatedEntrance>
      </ScrollView>
    </View>
  );
}

/* Jelajah ikon kota: pilih lokasi ikonik Jogja untuk melihat SPBU & charger terdekat. */
function JogjaExplorer({
  points,
  loading,
  onSelectPlace,
}: {
  points: LocationPoint[];
  loading: boolean;
  onSelectPlace: (place: LocationPoint) => void;
}) {
  const [index, setIndex] = useState(0);
  const [failedPhotos, setFailedPhotos] = useState<Record<string, boolean>>({});
  const spot = LANDMARKS[index];

  const nearest = useMemo(() => {
    return (['spbu', 'charger'] as PlaceKind[]).flatMap((kind) => {
      const best = points
        .filter((p) => p.kind === kind)
        .map((p) => ({ ...p, km: distanceKm(spot.lat, spot.lng, p.coordinates) }))
        .sort((a, b) => a.km - b.km)[0];
      return best && Number.isFinite(best.km) ? [best] : [];
    });
  }, [points, spot]);

  return (
    <View style={styles.explorerCard}>
      <View style={styles.explorerHeader}>
        <View style={styles.explorerHeaderCopy}>
          <Text style={styles.sectionTitle}>Dekat ikon Jogja</Text>
          <Text style={styles.explorerSubtitle}>
            Pilih tempat wisata untuk melihat pengisian terdekat.
          </Text>
        </View>
        <View style={styles.areaPill}>
          <Text style={styles.areaPillText}>{spot.area}</Text>
        </View>
      </View>

      {/* 3 Kartu Ikon Kota Yogyakarta */}
      <View style={styles.landmarkGrid}>
        {LANDMARKS.map((item, i) => {
          const isSelected = i === index;
          const isFailed = Boolean(failedPhotos[item.id]);

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Pilih ikon ${item.name}`}
              onPress={() => setIndex(i)}
              style={({ pressed }) => [
                styles.landmarkItem,
                isSelected ? styles.landmarkItemActive : styles.landmarkItemIdle,
                pressed && styles.pressed,
              ]}
            >
              {!isFailed ? (
                <Image
                  source={{ uri: commonsUrl(item.file, 500) }}
                  accessibilityLabel={item.name}
                  resizeMode="cover"
                  onError={() =>
                    setFailedPhotos((prev) => ({ ...prev, [item.id]: true }))
                  }
                  style={styles.landmarkImage}
                />
              ) : null}

              <View pointerEvents="none" style={styles.landmarkOverlay} />

              {isSelected ? (
                <View style={styles.activeTag}>
                  <Text style={styles.activeTagText}>Aktif</Text>
                </View>
              ) : null}

              <View style={styles.landmarkLabelWrap}>
                <Text style={styles.landmarkName} numberOfLines={1}>
                  {item.name}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* Daftar SPBU & Charger terdekat */}
      <View style={styles.nearestBox}>
        <View style={styles.nearestHeader}>
          <Text style={styles.nearestHeaderText}>Terdekat dari {spot.name}</Text>
          <Text style={styles.nearestHeaderText}>Jarak</Text>
        </View>

        {loading ? (
          <View style={styles.nearestEmpty}>
            <ActivityIndicator color={PRIMARY_MID} size="small" />
            <Text style={styles.nearestEmptyText}>Menghitung jarak...</Text>
          </View>
        ) : nearest.length === 0 ? (
          <View style={styles.nearestEmpty}>
            <Text style={styles.nearestEmptyText}>
              Belum ada titik dengan koordinat valid di sekitar {spot.name}.
            </Text>
          </View>
        ) : (
          nearest.map((p, idx) => {
            const isCharger = p.kind === 'charger';
            return (
              <Pressable
                key={p.id}
                accessibilityRole="button"
                accessibilityLabel={`${p.name ?? 'Lokasi'}, jarak ${p.km.toFixed(1)} kilometer`}
                onPress={() => onSelectPlace(p)}
                style={({ pressed }) => [
                  styles.nearestRow,
                  idx > 0 && styles.nearestRowBorder,
                  pressed && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.kindBadge,
                    isCharger
                      ? styles.kindBadgeCharger
                      : styles.kindBadgeSpbu,
                  ]}
                >
                  <Text
                    style={[
                      styles.kindBadgeText,
                      isCharger
                        ? styles.kindBadgeTextCharger
                        : styles.kindBadgeTextSpbu,
                    ]}
                  >
                    {isCharger ? 'Charger' : 'SPBU'}
                  </Text>
                </View>

                <View style={styles.nearestCopy}>
                  <Text style={styles.nearestName} numberOfLines={1}>
                    {p.name ?? 'Tanpa nama'}
                  </Text>
                  <Text style={styles.nearestCoords} numberOfLines={1}>
                    {p.coordinates ?? 'Koordinat belum tersedia'}
                  </Text>
                </View>

                <View style={styles.distancePill}>
                  <Text style={styles.distanceText}>{p.km.toFixed(1)} km</Text>
                </View>
              </Pressable>
            );
          })
        )}
      </View>

      {/* Atribusi foto Wikimedia Commons */}
      <View style={styles.attributionRow}>
        <Text style={styles.attributionLabel}>Foto (Wikimedia Commons):</Text>
        {LANDMARKS.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole="link"
            onPress={() => Linking.openURL(commonsPage(item.file))}
          >
            <Text style={styles.attributionLink}>{item.name}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function StatCard({
  icon,
  label,
  value,
  loading,
  onPress,
  accent = false,
}: {
  icon: IconName;
  label: string;
  value: number;
  loading: boolean;
  onPress: () => void;
  accent?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${loading ? 'memuat' : value}. Buka Data SPBU & Charger`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.statCard,
        accent ? styles.statCardAccent : styles.statCardDefault,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.statTopRow}>
        <View
          style={[
            styles.statIcon,
            accent ? styles.statIconAccent : styles.statIconDefault,
          ]}
        >
          <FontAwesome5
            name={icon}
            color={accent ? CHARGER_COLOR : PRIMARY_MID}
            size={12}
          />
        </View>
        <Text style={[styles.statValue, accent && styles.statValueAccent]}>
          {loading ? '–' : value}
        </Text>
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundColor: BG_CREAM,
  },
  pageBackgroundImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
    opacity: 0.62,
  },
  pageBackgroundOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  content: {
    width: '100%',
    maxWidth: 700,
    alignSelf: 'center',
    paddingHorizontal: 18,
    marginTop: 16,
  },
  appTitle: {
    marginBottom: 14,
    color: '#ffffff',
    fontSize: 30,
    letterSpacing: 1,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.65)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 5,
  },
  appTitleFont: {
    fontFamily: 'CinzelDecorative_900Black',
  },
  appTitleFallback: {
    fontFamily: 'serif',
    fontWeight: '900',
  },
  statsPanel: {
    padding: 14,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ebe3d5',
    borderTopWidth: 3,
    borderTopColor: GOLD_ACCENT,
    shadowColor: '#2c1e0f',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 11,
    borderRadius: 15,
    borderWidth: 1,
  },
  statCardDefault: {
    borderColor: '#efe7da',
    backgroundColor: '#fcfaf6',
  },
  statCardAccent: {
    borderColor: '#f5e1bc',
    backgroundColor: '#fffaf0',
  },
  statTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statIcon: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconDefault: {
    backgroundColor: PRIMARY_SOFT,
  },
  statIconAccent: {
    backgroundColor: CHARGER_SOFT,
  },
  statValue: {
    marginTop: 9,
    color: '#143b39',
    fontSize: 22,
    fontWeight: '800',
  },
  statValueAccent: {
    color: '#7a4b1e',
  },
  statLabel: {
    marginTop: 1,
    color: '#6b6459',
    fontSize: 11,
    fontWeight: '600',
  },
  ratioSection: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f2ece1',
  },
  ratioHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  ratioLabel: {
    color: '#6b6459',
    fontSize: 11,
    fontWeight: '600',
  },
  ratioValue: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: '700',
  },
  ratioTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: '#ede6d8',
    flexDirection: 'row',
    gap: 2,
    overflow: 'hidden',
  },
  ratioFillSpbu: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: PRIMARY_MID,
  },
  ratioFillCharger: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: GOLD_ACCENT,
  },
  sectionHeader: {
    marginTop: 22,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goldDiamond: {
    width: 7,
    height: 7,
    borderRadius: 1,
    backgroundColor: GOLD_ACCENT,
    transform: [{ rotate: '45deg' }],
  },
  sectionTitle: {
    color: '#143b39',
    fontSize: 16,
    fontWeight: '800',
  },
  sectionSub: {
    color: '#8c8170',
    fontSize: 11,
    fontWeight: '600',
  },
  shortcutGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  shortcut: {
    width: '48.5%',
    padding: 14,
    borderWidth: 1,
    borderColor: '#ebe3d5',
    borderRadius: 18,
    backgroundColor: '#ffffff',
  },
  pressed: {
    opacity: 0.72,
  },
  shortcutTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  shortcutIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY_SOFT,
  },
  shortcutIconGold: {
    backgroundColor: CHARGER_SOFT,
  },
  shortcutArrow: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f6f2ea',
  },
  shortcutTitle: {
    marginTop: 11,
    color: '#1f1c17',
    fontSize: 13,
    fontWeight: '800',
  },
  shortcutHint: {
    marginTop: 3,
    color: '#787063',
    fontSize: 11,
    lineHeight: 15,
  },
  explorerCard: {
    marginTop: 22,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#ebe3d5',
    backgroundColor: '#ffffff',
  },
  explorerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  explorerHeaderCopy: {
    flex: 1,
  },
  explorerSubtitle: {
    marginTop: 3,
    color: '#6b6459',
    fontSize: 11.5,
  },
  areaPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#fff5e0',
  },
  areaPillText: {
    color: '#8a5300',
    fontSize: 10.5,
    fontWeight: '700',
  },
  landmarkGrid: {
    flexDirection: 'row',
    gap: 9,
  },
  landmarkItem: {
    flex: 1,
    height: 112,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#06494b',
    borderWidth: 2,
    justifyContent: 'flex-end',
  },
  landmarkItemActive: {
    borderColor: GOLD_ACCENT,
  },
  landmarkItemIdle: {
    borderColor: 'transparent',
    opacity: 0.85,
  },
  landmarkImage: {
    ...StyleSheet.absoluteFill,
    width: '100%',
    height: '100%',
  },
  landmarkOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(3, 35, 37, 0.36)',
  },
  activeTag: {
    position: 'absolute',
    top: 7,
    right: 7,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: GOLD_ACCENT,
  },
  activeTagText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '800',
  },
  landmarkLabelWrap: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  landmarkName: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  nearestBox: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#efe7da',
    backgroundColor: '#fcfaf6',
    overflow: 'hidden',
  },
  nearestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#efe7da',
  },
  nearestHeaderText: {
    color: '#6b6459',
    fontSize: 11,
    fontWeight: '600',
  },
  nearestEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
  },
  nearestEmptyText: {
    color: '#787063',
    fontSize: 11.5,
    textAlign: 'center',
  },
  nearestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  nearestRowBorder: {
    borderTopWidth: 1,
    borderTopColor: '#efe7da',
  },
  kindBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  kindBadgeSpbu: {
    backgroundColor: PRIMARY_SOFT,
  },
  kindBadgeCharger: {
    backgroundColor: CHARGER_SOFT,
  },
  kindBadgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  kindBadgeTextSpbu: {
    color: PRIMARY,
  },
  kindBadgeTextCharger: {
    color: '#8a5300',
  },
  nearestCopy: {
    flex: 1,
  },
  nearestName: {
    color: '#1f1c17',
    fontSize: 12.5,
    fontWeight: '700',
  },
  nearestCoords: {
    marginTop: 2,
    color: '#787063',
    fontSize: 10.5,
  },
  distancePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#ebe3d5',
  },
  distanceText: {
    color: PRIMARY,
    fontSize: 11,
    fontWeight: '800',
  },
  attributionRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  attributionLabel: {
    color: '#857b6c',
    fontSize: 10,
  },
  attributionLink: {
    color: PRIMARY,
    fontSize: 10,
    textDecorationLine: 'underline',
  },
  footer: {
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  footerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2d8c7',
  },
  footerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    color: '#787063',
    fontSize: 11,
    fontWeight: '600',
  },
});

export default HomeScreen;