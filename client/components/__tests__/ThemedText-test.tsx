import * as React from 'react';
import { act } from 'react';
import renderer from 'react-test-renderer';

import { ThemedText } from '../ThemedText';

it(`renders correctly`, async () => {
  let instance: ReturnType<typeof renderer.create> | undefined;

  await act(async () => {
    instance = renderer.create(<ThemedText>Snapshot test!</ThemedText>);
  });

  expect(instance?.toJSON()).toMatchSnapshot();
});
