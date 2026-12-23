import { Vault } from '@iiif/helpers/vault';
import { act, render } from '@testing-library/react';
import { expect, test } from 'vitest';
import { SingleCanvasThumbnail } from '../src/components/SingleCanvasThumbnail';
import { VaultProvider } from '../src/context/VaultContext';

const id = 'https://example.org/canvas';
const thumb = { id: 'https://example.org/image/full/400,/0/default.jpg', type: 'Image', format: 'image/jpeg' };

async function renderThumbnail(thumbnail?: (typeof thumb & { width?: number; height?: number })[]) {
  const vault = new Vault();
  vault.loadSync(id, {
    id,
    type: 'Canvas',
    label: { en: ['Page 3'] },
    thumbnail,
    items: [
      {
        id: id + '/page',
        type: 'AnnotationPage',
        items: [
          {
            id: id + '/annotation',
            type: 'Annotation',
            motivation: 'painting',
            target: id,
            body: { id: 'https://example.org/full.jpg', type: 'Image' },
          },
        ],
      },
    ],
  });
  const view = render(
    <VaultProvider vault={vault}>
      <SingleCanvasThumbnail visible canvasId={id} fallback="No preview" />
    </VaultProvider>
  );
  // Flush the thumbnail helper's asynchronous selection before checking the fallback.
  await act(async () => {});
  return view;
}

test('renders an explicit canvas thumbnail without dimensions', async () => {
  const view = await renderThumbnail([thumb]);
  expect(view.getByRole('img', { name: 'Page 3' }).getAttribute('src')).toBe(thumb.id);
});

test('still renders a fixed-size thumbnail', async () => {
  const view = await renderThumbnail([{ ...thumb, width: 400, height: 542 }]);
  expect(view.getByRole('img').getAttribute('src')).toBe(thumb.id);
});

test('does not load an unknown-size painting as a thumbnail', async () => {
  const view = await renderThumbnail();
  expect(view.queryByRole('img')).toBeNull();
  expect(view.getByText('No preview')).toBeTruthy();
});
