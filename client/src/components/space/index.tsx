import * as React from 'react';

import SpaceMap from './spaceMap';
import PostPreview from './postPreview';
import StarPointView from './starPointView';

import LabelView from './labelView';
import LinkView from './linkView';

import useSelectedPost from './hooks';
import { toActive } from './canvas';

import type { SpaceMapData } from './type';

type Props = { map: SpaceMapData };

const Space = ({ map }: Props) => {
  const { latest, current, select } = useSelectedPost(map.stars);

  if (!current) {
    return (
      <p className="p-10 text-center text-muted">아직 작성한 글이 없어요.</p>
    );
  }

  const active = toActive(current.id, map);

  return (
    <SpaceMap
      // 폴더 글자도 끌어서 볼 수 있도록 이동 범위에 포함합니다.
      points={[
        ...map.stars,
        ...map.labels.flatMap(({ x, y, halfWidth }) => [
          { x: x - halfWidth, y },
          { x: x + halfWidth, y },
        ]),
      ]}
      focus={latest}
      preview={<PostPreview post={current} label={current.label} />}
    >
      <LinkView links={map.links} active={active.links} />
      {map.labels.map((label) => (
        <LabelView
          key={label.id}
          label={label}
          highlight={active.items.has(label.id)}
        />
      ))}
      <ul>
        {map.stars.map((star) => (
          <StarPointView
            key={star.id}
            post={star}
            active={star.id === current.id}
            highlight={active.items.has(star.id)}
            onSelect={select}
          />
        ))}
      </ul>
    </SpaceMap>
  );
};

export default Space;
