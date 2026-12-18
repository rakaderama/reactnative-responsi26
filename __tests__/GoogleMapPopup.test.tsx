import { fetchRoute, parseCoordinates } from '../src/components/map/mapShared';

test('parses valid coordinates and rejects invalid map coordinates', () => {
  expect(parseCoordinates('-7.7956,110.3695')).toEqual({
    lat: -7.7956,
    lng: 110.3695,
  });
  expect(parseCoordinates('-7.8012, 110.3646')).toEqual({
    lat: -7.8012,
    lng: 110.3646,
  });
  expect(parseCoordinates('bukan-koordinat')).toBeNull();
  expect(parseCoordinates('91,181')).toBeNull();
  expect(parseCoordinates(undefined)).toBeNull();
});

test('converts the OSRM driving route into map coordinates and travel metrics', async () => {
  const fetchSpy = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        routes: [
          {
            distance: 1250,
            duration: 360,
            geometry: {
              coordinates: [
                [110.3695, -7.7956],
                [110.3646, -7.8012],
              ],
            },
          },
        ],
      }),
      { status: 200 },
    ),
  );

  try {
    await expect(
      fetchRoute(
        { lat: -7.7956, lng: 110.3695 },
        { lat: -7.8012, lng: 110.3646 },
      ),
    ).resolves.toEqual({
      path: [
        { lat: -7.7956, lng: 110.3695 },
        { lat: -7.8012, lng: 110.3646 },
      ],
      distanceKm: 1.25,
      durationMin: 6,
    });
  } finally {
    fetchSpy.mockRestore();
  }
});
