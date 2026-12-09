import * as React from 'react';

import SpaceMap from './spaceMap';
import PostPreview from './postPreview';
import StarGroupView from './starGroupView';
import ParentView from './parentView';

import useSelectedPost from './hooks';
import { toParents } from './parents';

import type { StarGroup } from './type';
import { isSameLabel } from './label';

type Props = { groups: StarGroup[] };

const Space = ({ groups }: Props) => {
  const { all, latest, current, select } = useSelectedPost(groups);

  if (!current) {
    return (
      <p className="p-10 text-center text-muted">아직 작성한 글이 없어요.</p>
    );
  }

  const parents = toParents(groups);

  return (
    <SpaceMap
      // 상위 폴더 글자도 끌어서 볼 수 있도록 이동 범위에 포함합니다.
      points={[
        ...all.map(({ post }) => post),
        ...parents.map(({ x, y, width }) => ({ x: x - width, y })),
      ]}
      focus={latest.post}
      preview={<PostPreview post={current.post} label={current.label} />}
    >
      {parents.map((node) => (
        <ParentView key={node.path} node={node} />
      ))}
      {groups.map((group, index) => (
        <StarGroupView
          key={group.key}
          group={group}
          highlight={isSameLabel(current, group.posts)}
          selectedSlug={current.post.slug}
          onSelect={select}
        />
      ))}
    </SpaceMap>
  );
};

export default Space;
