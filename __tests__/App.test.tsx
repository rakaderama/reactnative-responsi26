import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import App from '../App';

test('registers the tabs and edit-location routes', async () => {
  let app: ReactTestRenderer.ReactTestRenderer | undefined;

  await act(async () => {
    app = ReactTestRenderer.create(<App />);
  });

  expect(app!.root.findByProps({ testID: 'screen-(tabs)' })).toBeTruthy();
  expect(
    app!.root.findByProps({ testID: 'screen-formeditlocation' }),
  ).toBeTruthy();

  await act(async () => {
    app?.unmount();
  });
});
