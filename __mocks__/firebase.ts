export function getApps() {
  return [];
}

export function getApp() {
  return {};
}

export function initializeApp(config: object) {
  return { config };
}

export function getDatabase(app: object) {
  return { app };
}

export function ref(database: object, path: string) {
  return { database, path };
}

export const remove = jest.fn(async (_reference: object) => undefined);
export const update = jest.fn(async (_reference: object, _value: object) => undefined);

let pointsData: unknown = null;

export function setPointsData(data: unknown) {
  pointsData = data;
}

export async function push(reference: object, value: object) {
  return { reference, value, key: 'test' };
}

export const onValue = jest.fn((
  _reference: object,
  callback: (snapshot: { val: () => unknown }) => void,
) => {
  callback({ val: () => pointsData });
  return () => {};
});
