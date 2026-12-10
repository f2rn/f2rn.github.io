import * as React from 'react';
import { SpaceMapData } from './type';
import useSelectedStar from './hooks/useSelectedStart';

import { toBounds } from './utils/canvasToSpaceData';
import { toActive } from './utils/toActive';

import MapTitle from './ui/mapTitle';
import PostPreview from './ui/postPreview';
import SpaceViewport from './ui/spaceViewport';
import LinkView from './ui/linkView';
import LabelView from './ui/labelView';
import StarPointView from './ui/starPointView';

type Props = { map: SpaceMapData };

/** 홈 화면: 글(별)과 폴더(글자)를 선으로 이은 지도에서 글을 골라 미리 봅니다. */
const Space = ({ map }: Props) => {
  const { latest, current, select } = useSelectedStar(map.stars);

  if (!current) {
    return (
      <p className="p-10 text-center text-muted">아직 작성한 글이 없어요.</p>
    );
  }

  const active = toActive(current.id, map);

  return (
    <SpaceViewport
      points={toBounds(map)}
      focus={latest ?? current}
      header={<MapTitle />}
      preview={<PostPreview star={current} />}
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
            star={star}
            active={star.id === current.id}
            highlight={active.items.has(star.id)}
            onSelect={select}
          />
        ))}
      </ul>
    </SpaceViewport>
  );
};

export default Space;
