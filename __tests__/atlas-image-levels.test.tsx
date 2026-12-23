import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, test } from 'vitest';
import { TileSet } from '../src/canvas-panel/render/TileSet';

const id = 'https://tiles.local/page';
const width = 2000;
const height = 1000;
type Options = React.ComponentProps<typeof TileSet>;

function render(overrides: Partial<Options['tiles']['imageService']>, imageCandidates?: Options['imageCandidates']) {
  const imageService = { id, width, height, type: 'ImageService3', profile: 'level1', ...overrides } as Options['tiles']['imageService'];
  return renderToStaticMarkup(
    <TileSet width={width} height={height} tiles={{ width, height, id, imageService }} imageCandidates={imageCandidates} />
  );
}

test('distinguishes fixed sizes in Image API 2 and 3', () => {
  const sizes = [{ width: 600, height: 300 }];
  expect(render({ sizes })).toContain('/full/600,300/0/default.jpg');
  expect(render({ type: 'ImageService2', sizes })).toContain('/full/600,/0/default.jpg');
});

test('only infers tile levels when the service permits regions', () => {
  expect(render({ profile: 'level2' }).match(/<tiled-image/g)).toHaveLength(4);
  expect(render({ tiles: [{ width: 512, scaleFactors: [1, 2] }] }).match(/<tiled-image/g)).toHaveLength(2);
  expect(render({})).toContain('/full/max/0/default.jpg');
  const markup = render({}, [{ id: 'test-preview', width: 50, height: 25 }]);
  expect(markup).toContain('test-preview');
  expect(markup).not.toContain('/full/max');
});
