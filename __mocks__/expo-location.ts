export const Accuracy = {
  Balanced: 3,
};

export async function hasServicesEnabledAsync() {
  return true;
}

export async function enableNetworkProviderAsync() {}

export async function requestForegroundPermissionsAsync() {
  return { status: 'granted' };
}

export async function getCurrentPositionAsync() {
  return {
    coords: {
      latitude: 0,
      longitude: 0,
      accuracy: 1,
    },
  };
}

export async function getLastKnownPositionAsync() {
  return null;
}
